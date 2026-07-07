import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CalendarCheck, Briefcase, Calendar, MessageSquare, Star,
  Wallet, BarChart2, Banknote, Users, User, Settings, Bell, ChevronDown,
  Menu, X, ExternalLink, LogOut, Sun, Moon, Store,
} from 'lucide-react';
import { getUnreadMessageCount, getUnreadNotificationCount, getVendorProfile } from '../api';
import { getAvatarUrl, getPortfolioImages } from '../utils/stockImages';
import './VendorLayout.css';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, subtitle: 'Overview of your business performance.' },
  { key: 'bookings', label: 'Bookings', icon: CalendarCheck, subtitle: 'Manage your bookings and reservations.' },
  { key: 'services', label: 'Services', icon: Briefcase, subtitle: 'Manage your service listings.' },
  { key: 'calendar', label: 'Calendar', icon: Calendar, subtitle: 'View your schedule at a glance.' },
  { key: 'messages', label: 'Messages', icon: MessageSquare, subtitle: 'Communicate with your clients.', badge: 'messages' },
  { key: 'reviews', label: 'Reviews', icon: Star, subtitle: 'See what clients are saying about you.' },
  { key: 'earnings', label: 'Earnings', icon: Wallet, subtitle: 'Track your earnings and financial performance.' },
  { key: 'analytics', label: 'Analytics', icon: BarChart2, subtitle: 'Track your performance and grow your business.' },
  { key: 'payouts', label: 'Payouts', icon: Banknote, subtitle: 'Manage your payouts and transaction history.' },
  { key: 'freelancers', label: 'Freelancers', icon: Users, subtitle: 'Discover and connect with talented professionals.' },
  { key: 'profile', label: 'Profile', icon: User, subtitle: 'Manage your business profile.' },
  { key: 'settings', label: 'Settings', icon: Settings, subtitle: 'Manage your account settings.' },
];

export default function VendorLayout({ user, handleLogout, dark, setDark }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [vendorProfileId, setVendorProfileId] = useState(null);
  const dropdownRef = useRef(null);

  const activeKey = location.pathname.split('/')[2] || 'dashboard';
  const activeItem = NAV_ITEMS.find(i => i.key === activeKey) || NAV_ITEMS[0];

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    getUnreadMessageCount(token).then(d => setUnreadMessages(d.unread_count ?? 0)).catch(() => {});
    getUnreadNotificationCount(token).then(d => setUnreadNotifications(d.unread_count ?? 0)).catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    getVendorProfile(token).then(d => setVendorProfileId(d.vendor_profile_id)).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'VENDOR') return <Navigate to="/dashboard" replace />;

  return (
    <div className="vlayout">
      <aside className={`vsidebar ${drawerOpen ? 'vsidebar-open' : ''}`}>
        <div className="vsidebar-header">
          <NavLink to="/vendor/dashboard" className="vsidebar-logo">
            <img src="/logo.png" alt="ihuze" className="vsidebar-logo-img" />
          </NavLink>
          <button className="vsidebar-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="vsidebar-nav">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.key}
              to={`/vendor/${item.key}`}
              className={({ isActive }) => `vnav-item ${isActive ? 'vnav-active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.badge === 'messages' && unreadMessages > 0 && (
                <span className="vnav-badge">{unreadMessages}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="vsidebar-promo" style={{ backgroundImage: `linear-gradient(rgba(0,135,62,0.82), rgba(0,156,74,0.88)), url(${getPortfolioImages('vendor-promo', 1)[0]})` }}>
          <div className="vpromo-illustration">
            <Store size={28} />
          </div>
          <p className="vpromo-title">Kwaguza ubucuruzi bwawe na ihuze</p>
          <p className="vpromo-sub">Reba amabwiriza yo kwagura ubucuruzi bwawe uyu munsi.</p>
          <button className="btn btn-primary vpromo-btn">Upgrade Now</button>
        </div>
        <p className="vsidebar-help">Need help? <a href="mailto:support@ihuze.rw">Contact Support</a></p>
      </aside>

      {drawerOpen && <div className="vsidebar-backdrop" onClick={() => setDrawerOpen(false)} />}

      <div className="vmain">
        <header className="vtopbar">
          <button className="vhamburger" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>

          <div className="vtopbar-titles">
            <h1>{activeItem.label}</h1>
            <p>{activeItem.subtitle}</p>
          </div>

          <div className="vtopbar-actions">
            <button
              className="vpill-btn"
              onClick={() => vendorProfileId && navigate(`/vendors/${vendorProfileId}`)}
              disabled={!vendorProfileId}
            >
              <span className="vpill-text">View Public Profile</span>
              <ExternalLink size={14} />
            </button>

            <button className="vicon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button className="vicon-btn vbell-btn" aria-label="Notifications">
              <Bell size={18} />
              {unreadNotifications > 0 && <span className="vbell-badge">{unreadNotifications}</span>}
            </button>

            <div className="vuser-menu" ref={dropdownRef}>
              <button className="vuser-badge" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <img className="vuser-avatar img-avatar" src={getAvatarUrl(user.email || user.full_name)} alt="" />
                <span className="vuser-info">
                  <span className="vuser-name">{user.full_name || 'Vendor'}</span>
                  <span className="vuser-role">Vendor</span>
                </span>
                <ChevronDown size={14} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    className="vuser-dropdown glass"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <NavLink to="/vendor/profile" className="vdropdown-item" onClick={() => setDropdownOpen(false)}>
                      <User size={14} /> Profile
                    </NavLink>
                    <NavLink to="/vendor/settings" className="vdropdown-item" onClick={() => setDropdownOpen(false)}>
                      <Settings size={14} /> Settings
                    </NavLink>
                    <hr className="vdropdown-divider" />
                    <button className="vdropdown-item vdropdown-logout" onClick={handleLogout}>
                      <LogOut size={14} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="vcontent">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
