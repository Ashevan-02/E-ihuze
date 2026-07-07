import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminUserList, activateUser, deactivateUser } from '../../api';
import { getAvatarUrl } from '../../utils/stockImages';
import './admin-pages.css';

const ROLES = ['', 'CLIENT', 'VENDOR', 'ADMIN'];

export default function AdminUsers({ lockedRole = '', title = 'Users' }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState(lockedRole);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    const token = localStorage.getItem('access_token');
    setLoading(true);
    getAdminUserList(token, { role, search }).then(setUsers).catch(() => setUsers([])).finally(() => setLoading(false));
  };

  useEffect(load, [role, search]);

  const toggleStatus = async (u) => {
    const token = localStorage.getItem('access_token');
    setBusyId(u.id);
    try {
      await (u.is_active ? deactivateUser : activateUser)(u.id, token);
      load();
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    {
      key: 'full_name', label: 'Name', render: r => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img className="img-avatar" src={getAvatarUrl(r.email || r.id)} alt="" style={{ width: 26, height: 26 }} />
          {r.full_name}
        </div>
      ),
    },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: r => <StatusPill status={r.role} /> },
    { key: 'is_active', label: 'Status', render: r => <StatusPill status={r.is_active ? 'active' : 'suspended'} /> },
    {
      key: 'actions', label: 'Actions', render: r => (
        <button className="atable-action" disabled={busyId === r.id} onClick={() => toggleStatus(r)}>
          {r.is_active ? 'Suspend' : 'Activate'}
        </button>
      ),
    },
  ];

  return (
    <div className="apage">
      <PanelCard
        title={title}
        action={
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div className="asearch-box" style={{ minWidth: 200 }}>
              <Search size={15} />
              <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {!lockedRole && (
              <select className="afilter-select" value={role} onChange={e => setRole(e.target.value)}>
                {ROLES.map(r => <option key={r} value={r}>{r || 'All Roles'}</option>)}
              </select>
            )}
          </div>
        }
      >
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={users} emptyMessage="No users found" />
        )}
      </PanelCard>
    </div>
  );
}
