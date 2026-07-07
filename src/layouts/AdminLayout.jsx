import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, UserCheck, UserCircle, Briefcase, CalendarCheck,
  Wallet, Banknote, Receipt, Star, MessageSquare, ShieldAlert, BarChart2,
  CreditCard, Tag, FileText, Settings, ScrollText, ChevronDown, Bell,
  Menu, X, LogOut, Sun, Moon,
} from 'lucide-react';
import { getUnreadNotificationCount } from '../api';
import { getAvatarUrl } from '../utils/stockImages';
import './AdminLayout.css';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'freelancers', label: 'Freelancers', icon: UserCheck },
  { key: 'clients', label: 'Clients', icon: UserCircle },
  { key: 'services', label: 'Services', icon: Briefcase },
  { key: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { key: 'earnings', label: 'Earnings', icon: Wallet },
  { key: 'payouts', label: 'Payouts', icon: Banknote },
  { key: 'transactions', label: 'Transactions', icon: Receipt },
  { key: 'reviews', label: 'Reviews & Ratings', icon: Star },
  { key: 'messages', label: 'Messages', icon: MessageSquare },
  { key: 'disputes', label: 'Disputes', icon: ShieldAlert },
  { key: 'reports', label: 'Reports & Analytics', icon: BarChart2 },
  { key: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { key: 'coupons', label: 'Coupons & Promotions', icon: Tag },
  { key: 'cms', label: 'CMS Management', icon: FileText },
  { key: 'settings', label: 'Settings', icon: Settings },
  { key: 'logs', label: 'System Logs', icon: ScrollText },
];

export default function AdminLayout({ user, handleLogout, dark, setDark }) {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    getUnreadNotificationCount(token).then(d => setUnreadNotifications(d.unread_count ?? 0)).catch(() => {});
  }, [location.pathname]);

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
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;

  return (
    <div className="alayout">
      <aside className={`asidebar ${drawerOpen ? 'asidebar-open' : ''}`}>
        <div className="asidebar-header">
          <NavLink to="/admin/dashboard" className="asidebar-logo">
            <img src="/logo.png" alt="E-IHuZE" className="asidebar-logo-img" />
            <span className="asidebar-wordmark">E-IHuZE Admin</span>
          </NavLink>
          <button className="asidebar-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="asidebar-nav">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.key}
              to={`/admin/${item.key}`}
              className={({ isActive }) => `anav-item ${isActive ? 'anav-active' : ''}`}
            >
              <item.icon size={17} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {drawerOpen && <div className="asidebar-backdrop" onClick={() => setDrawerOpen(false)} />}

      <div className="amain">
        <header className="atopbar">
          <button className="ahamburger" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>

          <div className="atopbar-titles">
            <p className="awelcome">Welcome back, {user.full_name?.split(' ')[0] || 'Admin'} 👋</p>
            <h1>E-IHuZE Admin Dashboard</h1>
            <p className="asubtitle">Monitor, manage and grow the E-IHuZE ecosystem.</p>
          </div>

          <div className="atopbar-actions">
            <button className="aicon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button className="aicon-btn abell-btn" aria-label="Notifications">
              <Bell size={18} />
              {unreadNotifications > 0 && <span className="abell-badge">{unreadNotifications}</span>}
            </button>

            <div className="auser-menu" ref={dropdownRef}>
              <button className="auser-badge" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <img className="auser-avatar img-avatar" src={getAvatarUrl(user.email || user.full_name)} alt="" />
                <span className="auser-info">
                  <span className="auser-name">{user.full_name || 'Admin'}</span>
                  <span className="auser-role">Super Admin</span>
                </span>
                <ChevronDown size={14} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    className="auser-dropdown glass"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <NavLink to="/admin/settings" className="adropdown-item" onClick={() => setDropdownOpen(false)}>
                      <Settings size={14} /> Settings
                    </NavLink>
                    <hr className="adropdown-divider" />
                    <button className="adropdown-item adropdown-logout" onClick={handleLogout}>
                      <LogOut size={14} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="acontent">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
