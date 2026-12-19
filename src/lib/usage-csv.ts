import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { newLine, validateDraft, type Draft } from '@/lib/workload-draft';

export const maxCsvBytes = 1_000_000;

function parseRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let endedQuote = false;
  const endField = () => { row.push(field.trim()); field = ''; endedQuote = false; };
  const endRow = () => { endField(); if (row.some(Boolean)) rows.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; endedQuote = true; }
      else field += c;
    } else if (c === ',' || c === '\n' || c === '\r') {
      if (c === ',') endField();
      else { endRow(); if (c === '\r' && text[i + 1] === '\n') i++; }
    } else if (c === '"' && !field && !endedQuote) quoted = true;
    else if (c === '"' || (endedQuote && c.trim())) throw new Error('CSV contains an invalid quoted field.');
    else field += c;
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  if (field || row.length) endRow();
  return rows;
}

export function importUsageCsv(text: string): Draft[] {
  if (new TextEncoder().encode(text).length > maxCsvBytes) throw new Error('CSV must be under 1 MB.');
  const [header, ...rows] = parseRows(text.replace(/^\uFEFF/, ''));
  if (!header || !rows.length || rows.length > 50) throw new Error('CSV must contain 1–50 usage rows.');
  const normalized = header.map(value => value.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
  const required = ['model', 'request_count', 'input_tokens', 'output_tokens'];
  if (new Set(normalized).size !== normalized.length || required.some(name => !normalized.includes(name))) throw new Error('CSV requires unique model, request_count, input_tokens and output_tokens columns.');
  return rows.map((row, index) => {
    const invalid = (message: string): never => { throw new Error(`CSV row ${index + 2}: ${message}`); };
    if (row.length !== header.length) invalid('column count does not match the header.');
    const value = (name: string) => row[normalized.indexOf(name)] ?? '';
    const model = value('model').toLowerCase();
    const provider = value('provider').toLowerCase();
    const candidates = MODEL_CATALOG.filter(item => (item.modelId.toLowerCase() === model || item.name.toLowerCase() === model) && (!provider || item.provider === provider));
    if (candidates.length !== 1) invalid('unknown or ambiguous model; use its exact catalog ID and provider.');
    const requests = Number(value('request_count'));
    const input = Number(value('input_tokens'));
    const output = Number(value('output_tokens'));
    if (required.slice(1).some(name => !/^\d+$/.test(value(name))) || ![requests, input, output].every(Number.isSafeInteger) || requests <= 0) invalid('request count must be positive and token totals must be non-negative whole numbers.');
    const draft: Draft = { ...newLine(), provider: candidates[0].provider, modelId: candidates[0].modelId,
      requestsPerMonth: String(requests), averageInputTokensPerRequest: String(input / requests), averageOutputTokensPerRequest: String(output / requests),
      inferredFields: ['taskType', 'qualityRequirement', 'repeatedPrefixShare', 'batchEligibleShare'] };
    if (!validateDraft(draft).success) invalid('average token counts exceed model limits.');
    return draft;
  });
}
