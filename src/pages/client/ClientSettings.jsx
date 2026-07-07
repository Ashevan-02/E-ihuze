import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import { getClientProfile, updateClientProfile } from '../../api';
import './client-pages.css';
import './ClientSettings.css';

export default function ClientSettings({ user, handleLogout }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ full_name: '', phone: '', address: '', preferred_communication_method: 'EMAIL' });
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getClientProfile(token).then(d => {
      setForm({
        full_name: d.full_name || '',
        phone: d.phone || '',
        address: d.address || '',
        preferred_communication_method: d.preferred_communication_method || 'EMAIL',
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const token = localStorage.getItem('access_token');
      await updateClientProfile(form, token);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setMessage(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(''), 4000);
    }
  };

  if (loading) return <div className="cpage-loading">Loading settings…</div>;

  return (
    <div className="cpage">
      <PanelCard title="Account">
        <div className="csettings-row"><span className="cform-group-label">Email</span><span>{user?.email}</span></div>
        <div className="csettings-row"><span className="cform-group-label">Name</span><span>{user?.first_name} {user?.last_name}</span></div>
      </PanelCard>

      <PanelCard title="Profile">
        <form onSubmit={handleSubmit}>
          {message && <p style={{ color: 'var(--green-mid)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{message}</p>}
          <div className="cform-group">
            <label>Display Name</label>
            <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div className="cform-grid">
            <div className="cform-group">
              <label>Phone</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="cform-group">
              <label>Preferred Contact Method</label>
              <select value={form.preferred_communication_method} onChange={e => setForm({ ...form, preferred_communication_method: e.target.value })}>
                <option value="EMAIL">Email</option>
                <option value="PHONE">Phone</option>
                <option value="WHATSAPP">WhatsApp</option>
              </select>
            </div>
          </div>
          <div className="cform-group">
            <label>Address</label>
            <textarea rows={3} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="cform-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
          </div>
        </form>
      </PanelCard>

      <PanelCard title="Notification Preferences">
        <div className="ctoggle-row">
          <div>
            <div className="clist-name">Email Alerts</div>
            <div className="clist-sub">Receive updates about your bookings and messages by email.</div>
          </div>
          <label className="ctoggle-switch">
            <input type="checkbox" checked={emailAlerts} onChange={e => setEmailAlerts(e.target.checked)} />
            <span className="ctoggle-slider" />
          </label>
        </div>
        <div className="ctoggle-row">
          <div>
            <div className="clist-name">SMS Alerts</div>
            <div className="clist-sub">Get a text message for urgent booking updates.</div>
          </div>
          <label className="ctoggle-switch">
            <input type="checkbox" checked={smsAlerts} onChange={e => setSmsAlerts(e.target.checked)} />
            <span className="ctoggle-slider" />
          </label>
        </div>
      </PanelCard>

      <PanelCard title="Danger Zone">
        <button className="btn btn-outline" style={{ color: '#EF4444', borderColor: '#EF4444' }} onClick={handleLogout}>
          <LogOut size={15} /> Logout
        </button>
      </PanelCard>
    </div>
  );
}
