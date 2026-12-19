import type { LeverSavings } from '@/lib/cost-engine/calculate';

export function usd(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

const levers = [
  ['downgrade', 'Model downgrade'],
  ['routing', 'Routing'],
  ['batch', 'Batch pricing'],
  ['caching', 'Prompt caching'],
  ['committedCapacity', 'Committed capacity (illustrative)'],
] as const satisfies readonly (readonly [keyof LeverSavings, string])[];

export default function SavingsChart({ savings }: { savings: LeverSavings }) {
  const total = Object.values(savings).reduce((sum, value) => sum + value, 0);
  return <section className="results-card" aria-labelledby="chart-heading">
    <h3 id="chart-heading">Where your savings come from</h3>
    <p className="muted">Estimated monthly savings by lever</p>
    <ul className="lever-chart">
      {levers.map(([key, label]) => <li key={key}>
        <div className="lever-label"><span>{label}</span><strong>{usd(savings[key])}</strong></div>
        <div className="bar-track" aria-hidden="true">
          <div className={`bar bar-${key}`} style={{ width: `${total > 0 ? Math.max(0, savings[key] / total * 100) : 0}%` }} />
        </div>
      </li>)}
    </ul>
  </section>;
}
