import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminServices, deleteAdminService } from '../../api';
import './admin-pages.css';

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getAdminServices(token).then(setServices).catch(() => setServices([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service listing? This cannot be undone.')) return;
    const token = localStorage.getItem('access_token');
    await deleteAdminService(id, token);
    load();
  };

  const columns = [
    { key: 'name', label: 'Service' },
    { key: 'vendor', label: 'Vendor' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price', render: r => `RWF ${Number(r.price).toLocaleString()}` },
    { key: 'location', label: 'Location' },
    { key: 'booking_count', label: 'Bookings' },
    { key: 'is_available', label: 'Status', render: r => <StatusPill status={r.is_available ? 'active' : 'suspended'} /> },
    {
      key: 'actions', label: 'Actions', render: r => (
        <button className="atable-action" style={{ background: '#EF4444' }} onClick={() => handleDelete(r.id)}>Delete</button>
      ),
    },
  ];

  return (
    <div className="apage">
      <PanelCard title="All Services">
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={services} emptyMessage="No services found" />
        )}
      </PanelCard>
    </div>
  );
}
