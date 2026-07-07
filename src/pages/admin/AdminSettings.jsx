import { useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import './admin-pages.css';
import './AdminSettings.css';

export default function AdminSettings() {
  const [emailVerification, setEmailVerification] = useState(true);
  const [publicRegistration, setPublicRegistration] = useState(true);
  const [commissionFee, setCommissionFee] = useState('5');

  return (
    <div className="apage">
      <PanelCard title="Platform Settings">
        <div className="atoggle-row">
          <div>
            <div className="alist-name">Require Email Verification</div>
            <div className="alist-sub">New accounts must verify their email before logging in.</div>
          </div>
          <label className="atoggle-switch">
            <input type="checkbox" checked={emailVerification} onChange={e => setEmailVerification(e.target.checked)} />
            <span className="atoggle-slider" />
          </label>
        </div>
        <div className="atoggle-row">
          <div>
            <div className="alist-name">Allow Public Registration</div>
            <div className="alist-sub">Anyone can register a client account without an invite.</div>
          </div>
          <label className="atoggle-switch">
            <input type="checkbox" checked={publicRegistration} onChange={e => setPublicRegistration(e.target.checked)} />
            <span className="atoggle-slider" />
          </label>
        </div>
      </PanelCard>

      <PanelCard title="Commission">
        <div className="aform-group" style={{ maxWidth: 200 }}>
          <label>Platform Commission Fee (%)</label>
          <input type="number" value={commissionFee} onChange={e => setCommissionFee(e.target.value)} />
        </div>
      </PanelCard>
    </div>
  );
}
