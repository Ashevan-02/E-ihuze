import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, CalendarCheck, MessageSquare, Heart, Star, Wallet, Settings,
  Search, ShoppingCart, Bell, ChevronDown, Menu, X, LogOut, Sun, Moon, Store,
} from 'lucide-react';
import { getUnreadMessageCount, getUnreadNotificationCount, getCartCount } from '../api';
import { getAvatarUrl, getPortfolioImages } from '../utils/stockImages';
import './ClientLayout.css';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { key: 'messages', label: 'Messages', icon: MessageSquare, badge: 'messages' },
  { key: 'favorites', label: 'Favorites', icon: Heart },
  { key: 'reviews', label: 'Reviews', icon: Star },
  { key: 'wallet', label: 'Wallet', icon: Wallet },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export default function ClientLayout({ user, handleLogout, dark, setDark }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    getUnreadMessageCount(token).then(d => setUnreadMessages(d.unread_count ?? 0)).catch(() => {});
    getUnreadNotificationCount(token).then(d => setUnreadNotifications(d.unread_count ?? 0)).catch(() => {});
    getCartCount(token).then(d => setCartCount(d.cart_count ?? 0)).catch(() => {});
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
  if (user.role !== 'CLIENT') return <Navigate to="/dashboard" replace />;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/services?q=${encodeURIComponent(search)}`);
  };

  return (
    <div className="clayout">
      <aside className={`csidebar ${drawerOpen ? 'csidebar-open' : ''}`}>
        <div className="csidebar-header">
          <NavLink to="/client/home" className="csidebar-logo">
            <img src="/logo.png" alt="ihuze" className="csidebar-logo-img" />
          </NavLink>
          <button className="csidebar-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="csidebar-nav">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.key}
              to={`/client/${item.key}`}
              className={({ isActive }) => `cnav-item ${isActive ? 'cnav-active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.badge === 'messages' && unreadMessages > 0 && (
                <span className="cnav-badge">{unreadMessages}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="csidebar-promo" style={{ backgroundImage: `linear-gradient(rgba(0,135,62,0.82), rgba(0,156,74,0.88)), url(${getPortfolioImages('client-promo', 1)[0]})` }}>
          <div className="cpromo-illustration">
            <Store size={28} />
          </div>
          <p className="cpromo-title">Become a Vendor</p>
          <p className="cpromo-sub">Grow your business with ihuze — join as a service provider today.</p>
          <button className="btn btn-primary cpromo-btn" onClick={() => navigate('/login')}>Get Started</button>
        </div>
      </aside>

      {drawerOpen && <div className="csidebar-backdrop" onClick={() => setDrawerOpen(false)} />}

      <div className="cmain">
        <header className="ctopbar">
          <button className="chamburger" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>

          <form className="csearch-form" onSubmit={handleSearchSubmit}>
            <Search size={16} />
            <input placeholder="Search for services (e.g. photographer, venue, catering...)" value={search} onChange={e => setSearch(e.target.value)} />
          </form>

          <div className="ctopbar-actions">
            <button className="cicon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button className="cicon-btn" onClick={() => navigate('/client/wallet')} aria-label="Cart">
              <ShoppingCart size={18} />
              {cartCount > 0 && <span className="cbell-badge">{cartCount}</span>}
            </button>

            <button className="cicon-btn cbell-btn" aria-label="Notifications">
              <Bell size={18} />
              {unreadNotifications > 0 && <span className="cbell-badge">{unreadNotifications}</span>}
            </button>

            <div className="cuser-menu" ref={dropdownRef}>
              <button className="cuser-badge" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <img className="cuser-avatar img-avatar" src={getAvatarUrl(user.email || user.full_name)} alt="" />
                <span className="cuser-info">
                  <span className="cuser-name">{user.full_name || 'Client'}</span>
                </span>
                <ChevronDown size={14} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    className="cuser-dropdown glass"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <NavLink to="/client/settings" className="cdropdown-item" onClick={() => setDropdownOpen(false)}>
                      <Settings size={14} /> Settings
                    </NavLink>
                    <hr className="cdropdown-divider" />
                    <button className="cdropdown-item cdropdown-logout" onClick={handleLogout}>
                      <LogOut size={14} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="ccontent">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
