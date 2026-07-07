import { useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import { registerVendor } from '../../api';
import './admin-pages.css';

export default function AdminAddVendor() {
  const [businessName, setBusinessName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    const generatedUsername = `${businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await registerVendor({
        email: ownerEmail,
        username: generatedUsername,
        first_name: firstName,
        last_name: lastName,
        phone_number: phone,
        password,
        password2: password,
      });
      setMessage(`Vendor account for "${businessName}" created successfully.`);
      setBusinessName(''); setOwnerEmail(''); setFirstName(''); setLastName(''); setPhone(''); setPassword('');
    } catch (err) {
      setError(err.message || 'Failed to create vendor account.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="apage">
      <PanelCard title="Add Vendor">
        <form onSubmit={handleSubmit}>
          {message && <p style={{ color: 'var(--green-mid)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{message}</p>}
          {error && <p style={{ color: '#EF4444', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{error}</p>}
          <div className="aform-group">
            <label>Business Name</label>
            <input required value={businessName} onChange={e => setBusinessName(e.target.value)} />
          </div>
          <div className="aform-grid">
            <div className="aform-group">
              <label>Owner First Name</label>
              <input required value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div className="aform-group">
              <label>Owner Last Name</label>
              <input required value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>
          <div className="aform-grid">
            <div className="aform-group">
              <label>Company Email</label>
              <input required type="email" value={ownerEmail} onChange={e => setOwnerEmail(e.target.value)} />
            </div>
            <div className="aform-group">
              <label>Business Phone</label>
              <input required value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="aform-group">
            <label>Initial Login Password</label>
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} />
          </div>
          <div className="aform-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create Vendor Account'}</button>
          </div>
        </form>
      </PanelCard>
    </div>
  );
}
