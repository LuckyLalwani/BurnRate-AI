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
  const colors = ['#947aff', '#55b9e8', '#f0b86c', '#6ed8c3', '#b5b7c4'];
  let offset = 0;
  const segments = levers.map(([key], index) => {
    const start = offset;
    offset += total > 0 ? savings[key] / total * 100 : 0;
    return `${colors[index]} ${start}% ${offset}%`;
  });
  return <section className="results-card" aria-labelledby="chart-heading">
    <h3 id="chart-heading">Where your savings come from</h3>
    <p className="muted">Estimated monthly savings by lever</p>
    <div className="donut-chart" style={{ background: total > 0 ? `conic-gradient(${segments.join(',')})` : 'var(--surface-alt)' }} aria-hidden="true"><div><span>Total monthly</span><strong>{usd(total)}</strong></div></div>
    <ul className="lever-chart">
      {levers.map(([key, label], index) => <li key={key}>
        <div className="lever-label"><span><i className="chart-dot" style={{ background: colors[index] }} aria-hidden="true" />{label}</span><strong>{usd(savings[key])}</strong></div>
        <div className="bar-track" aria-hidden="true">
          <div className={`bar bar-${key}`} style={{ width: `${total > 0 ? Math.max(0, savings[key] / total * 100) : 0}%`, background: colors[index] }} />
        </div>
      </li>)}
    </ul>
  </section>;
}
