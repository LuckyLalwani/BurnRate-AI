export default function MeterlineCta({ onSelect }: { onSelect: () => void }) {
  return <aside className="lead-cta">
    <h3>Capture more savings with Meterline</h3>
    <p>Request a conversation about committed API capacity and model routing for your workload.</p>
    <button className="primary" onClick={onSelect}>Request a Meterline call</button>
  </aside>;
}
