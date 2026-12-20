import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { MODEL_ASSESSMENTS } from '@/lib/cost-engine/tiers';
import type { WorkloadLine } from '@/types/workload';
import ModelRating from './model-rating';

export default function CatalogRatingsTable({ taskType }: { taskType: WorkloadLine['taskType'] }) {
  return <div className="table-wrap" tabIndex={0} role="region" aria-label="All model quality ratings"><table><thead><tr><th scope="col">Model</th><th scope="col">Quality rating</th><th scope="col">Evidence</th></tr></thead><tbody>{MODEL_CATALOG.map(model => <tr key={`${model.provider}:${model.modelId}`}><th scope="row">{model.name}</th><td><ModelRating tier={MODEL_ASSESSMENTS[model.modelId].tiers[taskType]} /></td><td><a href={MODEL_ASSESSMENTS[model.modelId].source}>Source</a></td></tr>)}</tbody></table></div>;
}
