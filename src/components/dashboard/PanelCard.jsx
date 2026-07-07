import './dashboard-components.css';

export default function PanelCard({ title, action, children, className = '' }) {
  return (
    <div className={`vpanel-card ${className}`}>
      {(title || action) && (
        <div className="vpanel-header">
          {title && <h3 className="vpanel-title">{title}</h3>}
          {action && <div className="vpanel-action">{action}</div>}
        </div>
      )}
      <div className="vpanel-body">{children}</div>
    </div>
  );
}
