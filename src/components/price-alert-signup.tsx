export default function PriceAlertSignup({ onSelect }: { onSelect: () => void }) {
  return <aside className="lead-cta">
    <h3>Get notified when prices drop</h3>
    <p>Register your interest in price updates for this workload.</p>
    <button onClick={onSelect}>Tell me when prices drop for my stack</button>
  </aside>;
}
