import type { LeverSavings } from '@/lib/cost-engine/calculate';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function usd(value: number) {
  return currency.format(value);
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
  const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];
  let offset = 0;
  const segments = levers.map(([key], index) => {
    const start = offset;
    offset += total > 0 ? savings[key] / total * 100 : 0;
    return `${colors[index]} ${start}% ${offset}%`;
  });
  return <section className="results-card" aria-labelledby="chart-heading">
    <h3 id="chart-heading">Where your savings come from</h3>
    <p className="muted">Estimated monthly savings by lever, including the optional commitment.</p>
    <div className="donut-chart" style={{ background: total > 0 ? `conic-gradient(${segments.join(',')})` : 'var(--surface-alt)' }} aria-hidden="true"><div><span>Total monthly</span><strong>{usd(total)}</strong></div></div>
    <ul className="lever-chart">
      {levers.map(([key, label], index) => <li key={key}>
        <div className="lever-label"><span><i className="chart-dot" style={{ background: colors[index] }} aria-hidden="true" />{label}</span><strong>{usd(savings[key])}</strong></div>
        <div className="bar-track" aria-hidden="true">
          <div className={`bar bar-${key}`} style={{ width: `${total > 0 ? Math.max(0, savings[key] / total * 100) : 0}%`, background: colors[index] }} />
        </div>
      </li>)}
    </ul>
    <p className="muted ledger-note">Savings reconcile to the estimated spend reduction. Replacement and routing are alternatives, so the same traffic receives credit only once.</p>
  </section>;
}
