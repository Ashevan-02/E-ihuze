import './dashboard-components.css';

export default function EmptyState({ icon: Icon, title = 'Nothing here yet', subtitle }) {
  return (
    <div className="vempty-state">
      {Icon && <Icon size={28} className="vempty-icon" />}
      <p className="vempty-title">{title}</p>
      {subtitle && <p className="vempty-subtitle">{subtitle}</p>}
    </div>
  );
}
