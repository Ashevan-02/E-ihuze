import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminVendors, verifyVendor, rejectVendor } from '../../api';
import { getAvatarUrl } from '../../utils/stockImages';
import './admin-pages.css';

const STATUSES = ['', 'PENDING', 'VERIFIED', 'REJECTED'];

export default function AdminFreelancers() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    const token = localStorage.getItem('access_token');
    setLoading(true);
    getAdminVendors(token).then(setVendors).catch(() => setVendors([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const act = async (fn, id) => {
    const token = localStorage.getItem('access_token');
    setBusyId(id);
    try {
      await fn(id, token);
      load();
    } finally {
      setBusyId(null);
    }
  };

  const filtered = status ? vendors.filter(v => v.verification_status === status) : vendors;

  const columns = [
    {
      key: 'business_name', label: 'Business Name', render: r => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img className="img-avatar" src={getAvatarUrl(r.business_name || r.id)} alt="" style={{ width: 26, height: 26 }} />
          {r.business_name}
        </div>
      ),
    },
    { key: 'owner_name', label: 'Owner' },
    { key: 'category', label: 'Category' },
    { key: 'location', label: 'Location' },
    { key: 'email', label: 'Email' },
    { key: 'verification_status', label: 'Status', render: r => <StatusPill status={r.verification_status} /> },
    {
      key: 'actions', label: 'Actions', render: r => (
        r.verification_status === 'PENDING' ? (
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button className="atable-action" disabled={busyId === r.id} onClick={() => act(verifyVendor, r.id)}>Verify</button>
            <button className="atable-action" style={{ background: '#EF4444' }} disabled={busyId === r.id} onClick={() => act(rejectVendor, r.id)}>Reject</button>
          </div>
        ) : null
      ),
    },
  ];

  return (
    <div className="apage">
      <PanelCard
        title="Freelancers"
        action={
          <select className="afilter-select" value={status} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
          </select>
        }
      >
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={filtered} emptyMessage="No freelancers found" />
        )}
      </PanelCard>
    </div>
  );
}
