import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import StatusPill from '../../components/dashboard/StatusPill';
import { getVendorProfile, updateVendorProfile } from '../../api';
import './vendor-pages.css';

const CATEGORIES = ['PHOTOGRAPHY', 'CATERING', 'MC', 'DECORATION', 'VENUE', 'MAKEUP', 'MUSIC', 'TRANSPORT', 'BRIDAL_WEAR', 'WEDDING_PLANNER', 'OTHER'];

export default function VendorProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('PENDING');
  const [form, setForm] = useState({
    business_name: '', business_category: 'VENUE', owner_name: '', contact_information: '',
    business_description: '', location: '', portfolio: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getVendorProfile(token).then(d => {
      setForm({
        business_name: d.business_name || '', business_category: d.business_category || 'VENUE',
        owner_name: d.owner_name || '', contact_information: d.contact_information || '',
        business_description: d.business_description || '', location: d.location || '',
        portfolio: d.portfolio || '',
      });
      setVerificationStatus(d.verification_status || 'PENDING');
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const token = localStorage.getItem('access_token');
      await updateVendorProfile(form, token);
      setMessage('Business profile updated successfully.');
    } catch (err) {
      setMessage(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(''), 4000);
    }
  };

  if (loading) return <div className="vpage-loading">Loading profile…</div>;

  return (
    <div className="vpage">
      <PanelCard title="Business Profile" action={<StatusPill status={verificationStatus} />}>
        <form onSubmit={handleSubmit}>
          {message && <p style={{ color: 'var(--green-mid)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{message}</p>}
          <div className="vform-grid">
            <div className="vform-group">
              <label>Business Name</label>
              <input required value={form.business_name} onChange={e => setForm({ ...form, business_name: e.target.value })} />
            </div>
            <div className="vform-group">
              <label>Category</label>
              <select value={form.business_category} onChange={e => setForm({ ...form, business_category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
          <div className="vform-grid">
            <div className="vform-group">
              <label>Owner Name</label>
              <input value={form.owner_name} onChange={e => setForm({ ...form, owner_name: e.target.value })} />
            </div>
            <div className="vform-group">
              <label>Contact Information</label>
              <input value={form.contact_information} onChange={e => setForm({ ...form, contact_information: e.target.value })} />
            </div>
          </div>
          <div className="vform-group">
            <label>Business Description</label>
            <textarea rows={4} value={form.business_description} onChange={e => setForm({ ...form, business_description: e.target.value })} />
          </div>
          <div className="vform-group">
            <label>Location</label>
            <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="vform-group">
            <label>Portfolio Image URLs (comma-separated)</label>
            <textarea rows={2} value={form.portfolio} onChange={e => setForm({ ...form, portfolio: e.target.value })} />
          </div>
          <div className="vform-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </PanelCard>
    </div>
  );
}
