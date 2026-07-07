import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import { getAdminActivityLogs } from '../../api';
import './admin-pages.css';

export default function AdminSystemLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getAdminActivityLogs(token).then(setLogs).catch(() => setLogs([])).finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'title', label: 'Event' },
    { key: 'description', label: 'Details' },
    { key: 'triggered_by_name', label: 'Triggered By', render: r => r.triggered_by_name || 'System' },
    { key: 'created_at', label: 'Timestamp', render: r => new Date(r.created_at).toLocaleString() },
  ];

  return (
    <div className="apage">
      <PanelCard title="System Logs">
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={logs} emptyMessage="No system activity yet" />
        )}
      </PanelCard>
    </div>
  );
}
