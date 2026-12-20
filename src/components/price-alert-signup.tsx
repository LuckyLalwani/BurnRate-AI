export default function PriceAlertSignup({ onSelect, disabled }: { onSelect: () => void; disabled?: boolean }) {
  return <aside className="lead-cta">
    <h3>Get notified when prices drop</h3>
    <p>Register your interest in price updates for this workload.</p>
    <button disabled={disabled} onClick={onSelect}>Tell me when prices drop for my stack</button>
  </aside>;
}
