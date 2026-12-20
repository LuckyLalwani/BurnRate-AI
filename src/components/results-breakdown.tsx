import type { WorkloadEstimate, LineEstimate } from '@/lib/cost-engine/calculate';
import Link from 'next/link';
import type { PublicReport } from '@/lib/report-schema';
import type { WorkloadLine } from '@/types/workload';
import ModelRating from './model-rating';
import CatalogRatings from './catalog-ratings';
import SavingsChart, { usd } from './savings-chart';

function recommendationText(recommendation: LineEstimate['recommendation']) {
  switch (recommendation.kind) {
    case 'downgrade': return recommendation.model.name;
    case 'routing': return `Route ${recommendation.easyRequestShare * 100}% to ${recommendation.easyRequestModel.name}`;
    case 'keep': return 'Keep current model';
  }
}

export default function ResultsBreakdown({ estimate, workloadLines, documentNavigation = false }: { estimate: WorkloadEstimate | PublicReport['estimate']; workloadLines?: readonly WorkloadLine[]; documentNavigation?: boolean }) {
  const NavigationLink = documentNavigation ? 'a' : Link;
  const { assumptions, monthlySavingsByLeverUsd: savings } = estimate;
  const independent = estimate.monthlySavingsBeforeCommitmentUsd;
  const reduction = estimate.currentMonthlyCostUsd > 0 ? Math.round(independent / estimate.currentMonthlyCostUsd * 100) : 0;
  const ledger = [ ['Model downgrade', savings.downgrade], ['Smart routing', savings.routing], ['Batch pricing', savings.batch], ['Prompt caching', savings.caching] ] as const;
  return <section className="results report-results" aria-labelledby="results-heading">
    <div className="results-heading"><h2 id="results-heading">Your savings estimate</h2><p className="muted">USD · Pricing snapshot {assumptions.pricingCheckedOn}</p></div>
    <dl data-scroll-reveal className="headline-metrics report-summary">
      <div><dt>Current monthly spend</dt><dd>{usd(estimate.currentMonthlyCostUsd)}<span className="period">/mo</span></dd></div>
      <div><dt>Self-serve optimized spend</dt><dd>{usd(estimate.monthlyCostBeforeCommitmentUsd)}<span className="period">/mo</span></dd></div>
      <div className="highlight"><dt>Independent monthly savings</dt><dd>{usd(independent)}<span className="period">/mo</span></dd><p className="summary-caption">{usd(independent * 12)}/yr · {reduction}% reduction</p></div>
    </dl>
    <section data-scroll-reveal className="commitment-panel" aria-labelledby="commitment-heading"><h3 id="commitment-heading">Optional Meterline offer estimate</h3><p>The illustrative {assumptions.committedCapacityDiscount * 100}% commitment discount applies to the self-serve optimized bill. Contract terms may vary.</p>
      <dl className="commitment-metrics"><div><dt>Additional monthly discount</dt><dd>{usd(savings.committedCapacity)}</dd></div><div><dt>Optimized monthly spend</dt><dd>{usd(estimate.optimizedMonthlyCostUsd)}</dd></div><div><dt>Total monthly savings</dt><dd>{usd(estimate.monthlySavingsUsd)}</dd></div><div><dt>Annual savings</dt><dd>{usd(estimate.annualSavingsUsd)}</dd></div></dl>
    </section>
    <section data-scroll-reveal className="results-card savings-ledger" aria-labelledby="ledger-heading"><h3 id="ledger-heading">How your savings are calculated</h3><p className="muted">We start with your estimated list-price bill and subtract each eligible saving once. These are monthly USD estimates.</p><dl>
      <div><dt>Current estimated spend</dt><dd>{usd(estimate.currentMonthlyCostUsd)}</dd></div>
      {ledger.map(([label, amount]) => <div key={label}><dt>{label}</dt><dd className={amount > 0 ? 'saving-value' : ''}>{amount > 0 ? '−' : ''}{usd(amount)}</dd></div>)}
      <div className="ledger-total"><dt>Self-serve optimized spend</dt><dd>{usd(estimate.monthlyCostBeforeCommitmentUsd)}</dd></div><div className="saving-value"><dt>Independent savings</dt><dd>{usd(independent)}</dd></div>
    </dl><p className="muted ledger-note">Model replacement and routing are alternatives. Batch and caching apply to eligible traffic after the model decision. The optional commitment is excluded here. Annual savings assume stable usage.</p></section>
    <section className="recommendations-section" aria-labelledby="recommendations-heading"><h3 id="recommendations-heading">Workload recommendations</h3><p className="muted">Compare estimated costs, quality ratings and trade-offs for each workload.</p>
    {estimate.lines.map((line, index) => {
      const workload = workloadLines?.[index];
      const recommendation = line.recommendation;
      return <article data-scroll-reveal key={line.id} className="results-card line-result">
        <div className="recommendation-summary"><p className="muted">Workload line {index + 1}{workload ? ` · ${workload.taskType.replaceAll('-', ' ')}` : ''}</p>
          <div className="current-model"><span>{line.currentModel.name} · {line.currentModel.provider}</span><ModelRating tier={line.currentModel.qualityTier} /></div>
          <div className="option-heading"><h4>{recommendation.kind !== 'keep' && <span aria-hidden="true">→ </span>}{recommendationText(recommendation)}</h4>{recommendation.kind !== 'keep' && <ModelRating tier={recommendation.kind === 'downgrade' ? recommendation.model.qualityTier : recommendation.easyRequestModel.qualityTier} />}</div>
          <p className="muted">Estimated monthly cost before commitment</p><div className="cost-change"><s>{usd(line.currentMonthlyCostUsd)}</s><span aria-hidden="true">→</span><strong>{usd(line.monthlyCostBeforeCommitmentUsd)}</strong></div><p className="saving-value">Save {usd(line.monthlySavingsBeforeCommitmentUsd)}/mo</p>
          {workload && <p className="muted workload-volume">{workload.requestsPerMonth.toLocaleString('en-US')} requests/mo · {workload.averageInputTokensPerRequest.toLocaleString('en-US')} input / {workload.averageOutputTokensPerRequest.toLocaleString('en-US')} output tokens per request</p>}
          <p>{recommendation.reason}</p>{!line.currentModelMeetsQuality && <p className="results-note">The current model falls below the requested task quality tier. Review quality before making changes.</p>}
        </div>
        <div className="model-comparison"><h5>Compare model options</h5>
          {line.modelOptions.length ? <div className="comparison-list">{line.modelOptions.map(option => <div className="comparison-row" key={option.modelId}>
            <div><strong>{option.name}</strong>{recommendation.kind === 'downgrade' && recommendation.model.modelId === option.modelId && recommendation.model.provider === option.provider && <span className="recommended-label">Recommended</span>}<p className="muted">{option.tradeOff}</p><a href={option.qualitySource}>Quality evidence for {option.name}</a></div>
            <div className="comparison-cost"><ModelRating tier={option.qualityTier} /><strong>{usd(option.monthlyCostBeforeCommitmentUsd)}/mo</strong><span className="muted">List {usd(option.listMonthlyCostUsd)}</span></div>
          </div>)}</div> : <p>No catalog model meets your quality and token limits.</p>}
          <p className="muted">Model options include eligible caching and batching before routing and commitment. Quality ratings represent sourced task tiers: frontier 3/3, balanced 2/3, economy 1/3, unrated when evidence is insufficient.</p>
          {workload && <CatalogRatings taskType={workload.taskType} />}
        </div>
      </article>;
    })}<p className="muted">Quality tiers are provisional estimates. Evaluate representative prompts before switching. <NavigationLink className="share-link" href="/pricing" prefetch={documentNavigation ? undefined : false}>Pricing sources</NavigationLink></p></section>
    <div data-scroll-reveal className="dashboard-charts"><SavingsChart savings={savings} /><section className="results-card honest-take"><h3>Honest take</h3><p>{independent < 50 ? 'Estimated independent savings are under $50 per month. Large changes may offer limited value for this workload.' : 'There is a meaningful estimated savings opportunity. Confirm model quality, cache eligibility and batch suitability before making changes.'}</p><h4>Live model comparisons</h4><p className="muted">Live prompt testing requires provider access and is currently unavailable. Compare estimated costs, quality tiers and trade-offs above.</p></section></div>
    <details data-scroll-reveal className="results-card"><summary>Calculation assumptions</summary><ul className="assumptions"><li>Baseline uses published standard prices and supplied billable token counts.</li><li>Replacement and routing are alternative plans. Routing assumes {assumptions.easyRequestShare * 100}% easy requests can be identified.</li><li>Caching assumes one write per {assumptions.cachedRequestsPerWrite} requests, subject to provider limits.</li><li>The optional commitment reduces the remaining provider bill by {assumptions.committedCapacityDiscount * 100}%.</li><li>Evaluate quality and latency on representative traffic before switching.</li></ul></details>
  </section>;
}
