import './dashboard-components.css';

const VARIANTS = {
  completed: 'success',
  approved: 'success',
  confirmed: 'success',
  active: 'success',
  verified: 'success',
  pending: 'warning',
  in_review: 'warning',
  open: 'info',
  cancelled: 'danger',
  rejected: 'danger',
  suspended: 'danger',
};

export default function StatusPill({ status }) {
  const key = String(status || '').toLowerCase();
  const variant = VARIANTS[key] || 'neutral';
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : '—';

  return <span className={`vstatus-pill vstatus-${variant}`}>{label}</span>;
}
