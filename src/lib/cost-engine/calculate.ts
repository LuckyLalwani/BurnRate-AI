import {
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
  type ModelReference,
  type Workload,
  type WorkloadLine,
} from '@/types/workload';
import {
  MODEL_CATALOG,
  PRICING_CHECKED_ON,
  findModel,
  getRates,
  type CatalogModel,
  type TokenRates,
} from './pricing';
import { MODEL_ASSESSMENTS, meetsQuality, type QualityTier } from './tiers';

const TOKENS_PER_MILLION = 1_000_000;
const CACHE_REQUESTS_PER_WRITE = 10;
const EASY_REQUEST_SHARE = 0.3;
const COMMITTED_CAPACITY_DISCOUNT = 0.2;

export const ENGINE_ASSUMPTIONS = {
  pricingCheckedOn: PRICING_CHECKED_ON,
  cachedRequestsPerWrite: CACHE_REQUESTS_PER_WRITE,
  easyRequestShare: EASY_REQUEST_SHARE,
  committedCapacityDiscount: COMMITTED_CAPACITY_DISCOUNT,
} as const;

export interface LeverSavings {
  downgrade: number;
  routing: number;
  batch: number;
  caching: number;
  committedCapacity: number;
}

interface CostSummary {
  currentMonthlyCostUsd: number;
  monthlyCostBeforeCommitmentUsd: number;
  monthlySavingsBeforeCommitmentUsd: number;
  optimizedMonthlyCostUsd: number;
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  monthlySavingsByLeverUsd: LeverSavings;
}

interface AssessedModel extends ModelReference {
  name: string;
  qualityTier: QualityTier;
  qualitySource: string;
}

interface ModelOption extends AssessedModel {
  listMonthlyCostUsd: number;
  monthlyCostBeforeCommitmentUsd: number;
  tradeOff: string;
}

type Recommendation = { reason: string } & (
  | { kind: 'keep' }
  | { kind: 'downgrade'; model: AssessedModel }
  | { kind: 'routing'; easyRequestModel: AssessedModel; easyRequestShare: number }
);

export interface LineEstimate extends CostSummary {
  id: string;
  currentModel: AssessedModel;
  currentModelMeetsQuality: boolean;
  recommendation: Recommendation;
  modelOptions: readonly ModelOption[];
}

export interface WorkloadEstimate extends CostSummary {
  assumptions: typeof ENGINE_ASSUMPTIONS;
  lines: readonly LineEstimate[];
}

interface ModelCost {
  list: number;
  afterBatch: number;
  afterCaching: number;
}

function fitsModel(line: WorkloadLine, model: CatalogModel): boolean {
  const { averageInputTokensPerRequest: input, averageOutputTokensPerRequest: output } = line;
  return input <= (model.maxInputTokens ?? Infinity)
    && output <= (model.maxOutputTokens ?? Infinity)
    && input + output <= (model.maxContextTokens ?? Infinity);
}

function validateLine(line: WorkloadLine): void {
  const { requestsPerMonth, averageInputTokensPerRequest: input, averageOutputTokensPerRequest: output } = line;
  if (!Number.isSafeInteger(requestsPerMonth) || requestsPerMonth < 0) {
    throw new RangeError(`Line "${line.id}" requires a non-negative integer request count.`);
  }
  if (![input, output].every((tokens) => Number.isFinite(tokens) && tokens >= 0 && tokens <= Number.MAX_SAFE_INTEGER)) {
    throw new RangeError(`Line "${line.id}" has invalid average token counts.`);
  }
  if (![line.repeatedPrefixShare, line.batchEligibleShare].every((share) => Number.isFinite(share) && share >= 0 && share <= 1)) {
    throw new RangeError(`Line "${line.id}" requires prefix and batch shares from 0 to 1.`);
  }
  if (!TASK_TYPES.includes(line.taskType) || !QUALITY_REQUIREMENTS.includes(line.qualityRequirement)) {
    throw new RangeError(`Line "${line.id}" has an unknown task or quality requirement.`);
  }
}

function coldCost(line: WorkloadLine, requests: number, rates: TokenRates): number {
  const perRequest = line.averageInputTokensPerRequest * rates.input
    + line.averageOutputTokensPerRequest * rates.output;
  return requests * perRequest / TOKENS_PER_MILLION;
}

function cachedCost(line: WorkloadLine, requests: number, rates: TokenRates): number {
  const cold = coldCost(line, requests, rates);
  const prefix = Math.floor(line.averageInputTokensPerRequest * line.repeatedPrefixShare);
  const { cache } = rates;
  if (!cache || prefix < cache.minimumPrefixTokens || requests <= cache.initialColdRequests) return cold;

  const writes = Math.max(cache.initialColdRequests, Math.ceil(requests / CACHE_REQUESTS_PER_WRITE));
  const reads = requests - writes;
  const prefixSavings = prefix * (reads * (rates.input - cache.read) + writes * (rates.input - cache.write));
  return cold - Math.max(0, prefixSavings) / TOKENS_PER_MILLION;
}

function estimateModel(line: WorkloadLine, model: CatalogModel, requests: number): ModelCost {
  const { standard, batch } = getRates(model, line.averageInputTokensPerRequest);
  const list = coldCost(line, requests, standard);
  const standardOnly = { list, afterBatch: list, afterCaching: cachedCost(line, requests, standard) };

  if (!batch || line.batchEligibleShare === 0 || requests === 0) return standardOnly;

  const batchRequests = requests * line.batchEligibleShare;
  const standardRequests = requests - batchRequests;
  const afterCaching = cachedCost(line, standardRequests, standard) + cachedCost(line, batchRequests, batch);
  if (afterCaching >= standardOnly.afterCaching) return standardOnly;

  const batchSavings = coldCost(line, batchRequests, standard) - coldCost(line, batchRequests, batch);
  return { list, afterBatch: list - batchSavings, afterCaching };
}

function assess(model: CatalogModel, task: WorkloadLine['taskType']): AssessedModel {
  const { tiers, source } = MODEL_ASSESSMENTS[model.modelId];
  return {
    provider: model.provider,
    modelId: model.modelId,
    name: model.name,
    qualityTier: tiers[task],
    qualitySource: source,
  };
}

function compareOptions(a: ModelOption, b: ModelOption): number {
  const byProjectedCost = a.monthlyCostBeforeCommitmentUsd - b.monthlyCostBeforeCommitmentUsd;
  const byListCost = a.listMonthlyCostUsd - b.listMonthlyCostUsd;
  const byId = a.modelId < b.modelId ? -1 : Number(a.modelId > b.modelId);
  return byProjectedCost || byListCost || byId;
}

function canRoute(line: WorkloadLine): boolean {
  return line.qualityRequirement !== 'must-stay-frontier'
    && (line.taskType === 'chat' || line.taskType === 'classification-extraction' || line.taskType === 'summarisation');
}

function combine(a: ModelCost, b: ModelCost): ModelCost {
  return {
    list: a.list + b.list,
    afterBatch: a.afterBatch + b.afterBatch,
    afterCaching: a.afterCaching + b.afterCaching,
  };
}

export function calculateWorkloadLine(line: WorkloadLine): LineEstimate {
  validateLine(line);
  const current = findModel(line.model);
  if (!current) throw new RangeError(`Line "${line.id}" has an unsupported provider and model combination.`);
  if (!fitsModel(line, current)) throw new RangeError(`Line "${line.id}" exceeds the current model's token limits.`);

  const currentModel = assess(current, line.taskType);
  const currentModelMeetsQuality = meetsQuality(currentModel.qualityTier, line.qualityRequirement);
  const requests = line.requestsPerMonth;
  const originalCost = estimateModel(line, current, requests);
  let best = originalCost;
  let recommendation: Recommendation = {
    kind: 'keep',
    reason: currentModelMeetsQuality
      ? `${current.name} has the lowest estimated cost among the plans considered for this workload.`
      : `Keep ${current.name} as the cost baseline and review whether it meets the requested quality level.`,
  };

  const options: ModelOption[] = [];
  const routingAllowed = currentModelMeetsQuality && canRoute(line);
  const easyRequests = requests * EASY_REQUEST_SHARE;
  const retainedCost = routingAllowed ? estimateModel(line, current, requests - easyRequests) : undefined;

  for (const model of MODEL_CATALOG) {
    if (!fitsModel(line, model)) continue;
    const assessment = assess(model, line.taskType);
    const cost = model === current ? originalCost : estimateModel(line, model, requests);

    if (meetsQuality(assessment.qualityTier, line.qualityRequirement)) {
      options.push({
        ...assessment,
        listMonthlyCostUsd: cost.list,
        monthlyCostBeforeCommitmentUsd: cost.afterCaching,
        tradeOff: MODEL_ASSESSMENTS[model.modelId].rationale,
      });

      if (cost.list < originalCost.list && cost.afterCaching < best.afterCaching) {
        best = cost;
        recommendation = {
          kind: 'downgrade',
          model: assessment,
          reason: `${model.name} meets the task's ${assessment.qualityTier} quality tier and reduces estimated monthly token cost.`,
        };
      }
    }

    if (retainedCost && model.modelTier === 'smallest' && cost.list < originalCost.list
      && meetsQuality(assessment.qualityTier, 'cheapest-that-works')) {
      const routed = combine(retainedCost, estimateModel(line, model, easyRequests));
      if (routed.afterCaching < best.afterCaching) {
        best = routed;
        recommendation = {
          kind: 'routing',
          easyRequestModel: assessment,
          easyRequestShare: EASY_REQUEST_SHARE,
          reason: `Send an assumed ${EASY_REQUEST_SHARE * 100}% of pre-screened easy requests to ${model.name} and keep the rest on ${current.name}.`,
        };
      }
    }
  }

  const modelSavings = originalCost.list - best.list;
  const beforeCommitment = best.afterCaching;
  const committedSavings = beforeCommitment * COMMITTED_CAPACITY_DISCOUNT;
  const monthlyCost = beforeCommitment - committedSavings;
  const monthlySavings = originalCost.list - monthlyCost;

  return {
    id: line.id,
    currentModel,
    currentModelMeetsQuality,
    recommendation,
    modelOptions: options.sort(compareOptions).slice(0, 3),
    currentMonthlyCostUsd: originalCost.list,
    monthlyCostBeforeCommitmentUsd: beforeCommitment,
    monthlySavingsBeforeCommitmentUsd: originalCost.list - beforeCommitment,
    optimizedMonthlyCostUsd: monthlyCost,
    monthlySavingsUsd: monthlySavings,
    annualSavingsUsd: monthlySavings * 12,
    monthlySavingsByLeverUsd: {
      downgrade: recommendation.kind === 'downgrade' ? modelSavings : 0,
      routing: recommendation.kind === 'routing' ? modelSavings : 0,
      batch: Math.max(0, best.list - best.afterBatch),
      caching: Math.max(0, best.afterBatch - beforeCommitment),
      committedCapacity: committedSavings,
    },
  };
}

export function calculateWorkload(workload: Workload): WorkloadEstimate {
  const lines = workload.lines.map(calculateWorkloadLine);
  let current = 0;
  let beforeCommitment = 0;
  let optimized = 0;
  const savings = { downgrade: 0, routing: 0, batch: 0, caching: 0, committedCapacity: 0 };

  for (const line of lines) {
    current += line.currentMonthlyCostUsd;
    beforeCommitment += line.monthlyCostBeforeCommitmentUsd;
    optimized += line.optimizedMonthlyCostUsd;
    savings.downgrade += line.monthlySavingsByLeverUsd.downgrade;
    savings.routing += line.monthlySavingsByLeverUsd.routing;
    savings.batch += line.monthlySavingsByLeverUsd.batch;
    savings.caching += line.monthlySavingsByLeverUsd.caching;
    savings.committedCapacity += line.monthlySavingsByLeverUsd.committedCapacity;
  }

  return {
    assumptions: ENGINE_ASSUMPTIONS,
    lines,
    currentMonthlyCostUsd: current,
    monthlyCostBeforeCommitmentUsd: beforeCommitment,
    monthlySavingsBeforeCommitmentUsd: current - beforeCommitment,
    optimizedMonthlyCostUsd: optimized,
    monthlySavingsUsd: current - optimized,
    annualSavingsUsd: (current - optimized) * 12,
    monthlySavingsByLeverUsd: savings,
  };
}
