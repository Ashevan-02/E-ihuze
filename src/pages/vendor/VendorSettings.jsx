import { useState } from 'react';
import { LogOut } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import './vendor-pages.css';
import './VendorSettings.css';

export default function VendorSettings({ user, handleLogout }) {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [bookingAlerts, setBookingAlerts] = useState(true);

  return (
    <div className="vpage">
      <PanelCard title="Account">
        <div className="vsettings-row">
          <span className="vform-group-label">Email</span>
          <span>{user?.email}</span>
        </div>
      </PanelCard>

      <PanelCard title="Notification Preferences">
        <div className="vtoggle-row">
          <div>
            <div className="vlist-name">Email Alerts</div>
            <div className="vlist-sub">Receive updates about bookings and messages by email.</div>
          </div>
          <label className="vtoggle-switch">
            <input type="checkbox" checked={emailAlerts} onChange={e => setEmailAlerts(e.target.checked)} />
            <span className="vtoggle-slider" />
          </label>
        </div>
        <div className="vtoggle-row">
          <div>
            <div className="vlist-name">SMS Alerts</div>
            <div className="vlist-sub">Get a text message for urgent booking updates.</div>
          </div>
          <label className="vtoggle-switch">
            <input type="checkbox" checked={smsAlerts} onChange={e => setSmsAlerts(e.target.checked)} />
            <span className="vtoggle-slider" />
          </label>
        </div>
        <div className="vtoggle-row">
          <div>
            <div className="vlist-name">New Booking Notifications</div>
            <div className="vlist-sub">Notify me immediately when a client makes a new booking.</div>
          </div>
          <label className="vtoggle-switch">
            <input type="checkbox" checked={bookingAlerts} onChange={e => setBookingAlerts(e.target.checked)} />
            <span className="vtoggle-slider" />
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
