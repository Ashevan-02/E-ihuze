import './dashboard-components.css';

export default function StatCard({ icon: Icon, tint = 'green', value, label, delta }) {
  return (
    <div className="vstat-card">
      <div className={`vstat-icon vstat-icon-${tint}`}>
        <Icon size={20} />
      </div>
      <div className="vstat-body">
        <span className="vstat-value">{value}</span>
        <span className="vstat-label">{label}</span>
        {delta != null && delta !== '' && (
          <span className="vstat-delta">{delta}</span>
        )}
      </div>
    </div>
  );
}
