import { useEffect, useState } from 'react';
import { PlusCircle, Edit3, Trash2, Briefcase } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import EmptyState from '../../components/dashboard/EmptyState';
import {
  getVendorServices, createVendorService, updateVendorService,
  deleteVendorService, uploadServiceImages,
} from '../../api';
import { getCategoryImage } from '../../utils/stockImages';
import './vendor-pages.css';

const CATEGORIES = ['PHOTOGRAPHY', 'CATERING', 'MC', 'DECORATION', 'VENUE', 'MAKEUP', 'MUSIC', 'TRANSPORT', 'BRIDAL_WEAR', 'WEDDING_PLANNER', 'OTHER'];

const emptyForm = {
  name: '', category: 'PHOTOGRAPHY', description: '', location: '',
  price: '', price_description: '', min_guests: '', max_guests: '', is_available: true,
};

export default function VendorServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    const token = localStorage.getItem('access_token');
    getVendorServices(token).then(setServices).catch(() => setServices([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFiles([]);
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name || '', category: s.category || 'PHOTOGRAPHY', description: s.description || '',
      location: s.location || '', price: s.price || '', price_description: s.price_description || '',
      min_guests: s.min_guests || '', max_guests: s.max_guests || '', is_available: s.is_available,
    });
    setFiles([]);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const token = localStorage.getItem('access_token');
    const payload = {
      ...form,
      price: parseFloat(form.price),
      min_guests: form.min_guests ? parseInt(form.min_guests) : null,
      max_guests: form.max_guests ? parseInt(form.max_guests) : null,
    };
    try {
      let service;
      if (editingId) {
        service = await updateVendorService(editingId, payload, token);
      } else {
        service = await createVendorService(payload, token);
      }
      if (files.length > 0) {
        await uploadServiceImages(service.id, files, !editingId, token);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message || 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    const token = localStorage.getItem('access_token');
    await deleteVendorService(id, token);
    load();
  };

  if (loading) return <div className="vpage-loading">Loading services…</div>;

  return (
    <div className="vpage">
      <div className="vform-actions">
        <button className="btn btn-primary" onClick={openCreate}>
          <PlusCircle size={16} /> Add Service
        </button>
      </div>

      {showForm && (
        <PanelCard title={editingId ? 'Edit Service' : 'New Service'}>
          <form onSubmit={handleSubmit}>
            {error && <p style={{ color: '#EF4444', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{error}</p>}
            <div className="vform-grid">
              <div className="vform-group">
                <label>Name</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="vform-group">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="vform-group">
              <label>Description</label>
              <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="vform-grid">
              <div className="vform-group">
                <label>Location</label>
                <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="vform-group">
                <label>Price (RWF)</label>
                <input required type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
            </div>
            <div className="vform-grid">
              <div className="vform-group">
                <label>Price Description</label>
                <input placeholder="e.g. per plate, per day" value={form.price_description} onChange={e => setForm({ ...form, price_description: e.target.value })} />
              </div>
              <div className="vform-group">
                <label>Guest Capacity (min–max)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input type="number" placeholder="Min" value={form.min_guests} onChange={e => setForm({ ...form, min_guests: e.target.value })} />
                  <input type="number" placeholder="Max" value={form.max_guests} onChange={e => setForm({ ...form, max_guests: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="vform-group">
              <label>Photos</label>
              <input type="file" multiple accept="image/*" onChange={e => setFiles(Array.from(e.target.files))} />
            </div>
            <div className="vform-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Service'}
              </button>
              <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </PanelCard>
      )}

      <PanelCard title="My Services">
        {services.length > 0 ? (
          <div className="vservices-grid">
            {services.map(s => {
              const cover = s.images?.find(img => img.is_cover) || s.images?.[0];
              return (
              <div className="vservice-card" key={s.id}>
                <div className="vservice-thumb">
                  <img className="img-thumb" src={cover ? cover.image : getCategoryImage(s.category)} alt={s.name} />
                </div>
                <div className="vservice-body">
                  <div className="vlist-name">{s.name}</div>
                  <div className="vlist-sub">{s.category} · RWF {Number(s.price).toLocaleString()}</div>
                </div>
                <div className="vservice-actions">
                  <button className="vicon-btn-sm" onClick={() => openEdit(s)}><Edit3 size={14} /></button>
                  <button className="vicon-btn-sm vicon-danger" onClick={() => handleDelete(s.id)}><Trash2 size={14} /></button>
                </div>
              </div>
              );
            })}
          </div>
        ) : (
          <EmptyState icon={Briefcase} title="No services yet" subtitle="Add your first service listing to start receiving bookings." />
        )}
      </PanelCard>
    </div>
  );
}
