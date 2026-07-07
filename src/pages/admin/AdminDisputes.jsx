import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getDisputes, resolveDispute, updateDisputeStatus } from '../../api';
import './admin-pages.css';

const STATUSES = ['', 'OPEN', 'IN_REVIEW', 'RESOLVED'];

export default function AdminDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [resolving, setResolving] = useState(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getDisputes(token).then(setDisputes).catch(() => setDisputes([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markInReview = async (d) => {
    const token = localStorage.getItem('access_token');
    await updateDisputeStatus(d.id, 'IN_REVIEW', token);
    load();
  };

  const submitResolution = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      await resolveDispute(resolving.id, note, token);
      setResolving(null);
      setNote('');
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = status ? disputes.filter(d => d.status === status) : disputes;

  const columns = [
    { key: 'raised_by_name', label: 'Raised By' },
    { key: 'booking_service', label: 'Booking Service' },
    { key: 'dispute_type', label: 'Type' },
    { key: 'description', label: 'Description' },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    {
      key: 'actions', label: 'Actions', render: r => (
        r.status !== 'RESOLVED' ? (
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {r.status === 'OPEN' && (
              <button className="atable-action" onClick={() => markInReview(r)}>Mark In Review</button>
            )}
            <button className="atable-action" onClick={() => setResolving(r)}>Resolve</button>
          </div>
        ) : null
      ),
    },
  ];

  return (
    <div className="apage">
      <PanelCard
        title="Disputes"
        action={
          <select className="afilter-select" value={status} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
          </select>
        }
      >
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={filtered} emptyMessage="No disputes found" />
        )}
      </PanelCard>

      {resolving && (
        <div className="amodal-backdrop" onClick={() => setResolving(null)}>
          <div className="amodal-card" onClick={e => e.stopPropagation()}>
            <h3>Resolve Dispute #{resolving.id}</h3>
            <form onSubmit={submitResolution}>
              <div className="aform-group">
                <label>Resolution Note</label>
                <textarea rows={4} required value={note} onChange={e => setNote(e.target.value)} placeholder="Describe how this dispute was resolved..." />
              </div>
              <div className="aform-actions">
                <button className="btn btn-primary" type="submit" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Mark Resolved'}
                </button>
                <button className="btn btn-outline" type="button" onClick={() => setResolving(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
