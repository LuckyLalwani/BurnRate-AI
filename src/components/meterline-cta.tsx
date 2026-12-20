export default function MeterlineCta({ onSelect, disabled }: { onSelect: () => void; disabled?: boolean }) {
  return <aside className="lead-cta">
    <h3>Capture more savings with Meterline</h3>
    <p>Request a conversation about committed API capacity and model routing for your workload.</p>
    <button className="primary" disabled={disabled} onClick={onSelect}>Request a Meterline call</button>
  </aside>;
}
