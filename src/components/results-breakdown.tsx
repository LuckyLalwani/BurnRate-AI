import type { WorkloadEstimate, LineEstimate } from '@/lib/cost-engine/calculate';
import type { PublicReport } from '@/lib/report-schema';
import type { WorkloadLine } from '@/types/workload';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { MODEL_ASSESSMENTS, type QualityTier } from '@/lib/cost-engine/tiers';
import SavingsChart, { usd } from './savings-chart';

function recommendationText(recommendation: LineEstimate['recommendation']) {
  switch (recommendation.kind) {
    case 'downgrade': return `Switch to ${recommendation.model.name}`;
    case 'routing': return `Route ${recommendation.easyRequestShare * 100}% to ${recommendation.easyRequestModel.name}`;
    case 'keep': return 'Keep current model';
  }
}

const tierRatings: Record<QualityTier, number> = { frontier: 3, balanced: 2, economy: 1, unrated: 0 };
function ModelRating({ tier }: { tier: QualityTier }) {
  const rank = tierRatings[tier];
  return <span className="model-rating"><span className="rating-dots" aria-hidden="true">{Array.from({ length: 3 }, (_, index) => <i key={index} className={index < rank ? 'filled' : ''} />)}</span><span>{tier === 'unrated' ? 'Unrated' : `${tier} · ${rank}/3`}</span></span>;
}

export default function ResultsBreakdown({ estimate, workloadLines }: { estimate: WorkloadEstimate | PublicReport['estimate']; workloadLines?: readonly WorkloadLine[] }) {
  const { assumptions } = estimate;
  return <section className="results" aria-labelledby="results-heading">
    <div className="results-heading">
      <h2 id="results-heading">Your savings estimate</h2>
      <p className="muted">USD · Pricing snapshot {assumptions.pricingCheckedOn}</p>
    </div>
    <dl className="headline-metrics">
      <div><dt>Current monthly spend</dt><dd>{usd(estimate.currentMonthlyCostUsd)}</dd></div>
      <div><dt>Optimized monthly spend</dt><dd>{usd(estimate.optimizedMonthlyCostUsd)}</dd></div>
      <div className="highlight"><dt>Monthly savings</dt><dd>{usd(estimate.monthlySavingsUsd)}</dd></div>
      <div className="highlight"><dt>Annual savings</dt><dd>{usd(estimate.annualSavingsUsd)}</dd></div>
    </dl>
    <div className="dashboard-charts"><section className="results-card" aria-labelledby="spend-comparison-heading">
      <h3 id="spend-comparison-heading">Monthly spend comparison</h3>
      {([
        ['Current estimate', estimate.currentMonthlyCostUsd],
        ['Self-serve optimized estimate', estimate.monthlyCostBeforeCommitmentUsd],
        ['With illustrative commitment', estimate.optimizedMonthlyCostUsd],
      ] as const).map(([label, amount], index) => <div className="spend-row" key={label}>
        <div className="lever-label"><span>{label}</span><strong>{usd(amount)}</strong></div>
        <div className="preview-track" aria-hidden="true"><div className={`preview-fill ${index === 0 ? 'current' : 'optimized'}`} style={{ width: `${estimate.currentMonthlyCostUsd > 0 ? Math.min(100, amount / estimate.currentMonthlyCostUsd * 100) : 0}%` }} /></div>
      </div>)}
      <p className="muted">Independent monthly savings: {usd(estimate.monthlySavingsBeforeCommitmentUsd)}. Annual savings assume constant monthly usage.</p>
    </section><SavingsChart savings={estimate.monthlySavingsByLeverUsd} /></div>
    <div className="commitment-panel"><strong>Optional Meterline commitment</strong><p>The illustrative {assumptions.committedCapacityDiscount * 100}% discount adds {usd(estimate.monthlySavingsByLeverUsd.committedCapacity)} in estimated monthly savings. Contract terms may vary.</p></div>
    {estimate.monthlySavingsUsd < 50 && <p className="results-note">Estimated savings are under $50 per month. Large changes may offer limited value for this workload.</p>}
    <h3 className="breakdown-heading">Workload breakdown</h3>
    <p className="muted">Task-specific quality ratings reflect the sourced tier judgments: frontier 3/3, balanced 2/3, economy 1/3. Unrated means insufficient evidence.</p>
    {estimate.lines.map((line, index) => <article key={line.id} className="results-card line-result">
      <p className="muted">Line {index + 1} · {line.currentModel.provider}</p>
      <div className="option-heading"><h4>{line.currentModel.name}</h4><ModelRating tier={line.currentModel.qualityTier} /></div>
      <dl className="line-metrics">
        <div><dt>Current / month</dt><dd>{usd(line.currentMonthlyCostUsd)}</dd></div>
        <div><dt>Optimized / month</dt><dd>{usd(line.optimizedMonthlyCostUsd)}</dd></div>
        <div><dt>Savings / month</dt><dd>{usd(line.monthlySavingsUsd)}</dd></div>
      </dl>
      <p className="recommendation">{recommendationText(line.recommendation)}</p>
      {line.recommendation.kind !== 'keep' && <ModelRating tier={line.recommendation.kind === 'downgrade' ? line.recommendation.model.qualityTier : line.recommendation.easyRequestModel.qualityTier} />}
      <p>{line.recommendation.reason}</p>
      {!line.currentModelMeetsQuality && <p className="results-note">The current model falls below the requested task quality tier. Review quality before making changes.</p>}
      <h5>Top model options</h5>
      <p className="muted">Full-workload monthly estimates before the committed-capacity discount. Quality tiers are task-specific judgments.</p>
      {line.modelOptions.length ? <div className="model-options">
        {line.modelOptions.map(option => <div className="model-option" key={option.modelId}>
          <div className="option-heading"><strong>{option.name}</strong><ModelRating tier={option.qualityTier} /></div>
          <dl className="option-prices">
            <div><dt>List / month</dt><dd>{usd(option.listMonthlyCostUsd)}</dd></div>
            <div><dt>With eligible levers / month</dt><dd>{usd(option.monthlyCostBeforeCommitmentUsd)}</dd></div>
          </dl>
          <p>{option.tradeOff}</p>
          <a href={option.qualitySource}>Quality evidence for {option.name}</a>
        </div>)}
      </div> : <p>No catalog model meets the stated task quality and token limits.</p>}
      {workloadLines?.[index] && <details className="catalog-ratings"><summary>All catalog model ratings for this task</summary><div className="table-wrap" tabIndex={0} role="region" aria-label="All model quality ratings"><table><thead><tr><th scope="col">Model</th><th scope="col">Quality rating</th><th scope="col">Evidence</th></tr></thead><tbody>{MODEL_CATALOG.map(model => <tr key={`${model.provider}:${model.modelId}`}><th scope="row">{model.name}</th><td><ModelRating tier={MODEL_ASSESSMENTS[model.modelId].tiers[workloadLines[index].taskType]} /></td><td><a href={MODEL_ASSESSMENTS[model.modelId].source}>Source</a></td></tr>)}</tbody></table></div></details>}
    </article>)}
    <details className="results-card"><summary>Calculation assumptions</summary>
      <ul className="assumptions">
        <li>Baseline uses standard input and output prices and the supplied billable token counts.</li>
        <li>Full replacement and partial routing are alternative plans. Routing assumes {assumptions.easyRequestShare * 100}% easy requests can be identified in advance.</li>
        <li>Batch and cache apply only to eligible traffic on the selected models. Caching assumes one write per {assumptions.cachedRequestsPerWrite} requests, subject to provider limits.</li>
        <li>The illustrative commitment reduces the remaining provider bill by {assumptions.committedCapacityDiscount * 100}%.</li>
        <li>Evaluate quality and latency on representative traffic before switching.</li>
      </ul>
    </details>
  </section>;
}
