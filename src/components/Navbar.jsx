import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Menu, X, LogOut, User, Settings, Layout } from 'lucide-react';
import { getAvatarUrl } from '../utils/stockImages';
import './Navbar.css';

const dashboardPathFor = (role) => {
  if (role === 'VENDOR') return '/vendor/dashboard';
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'CLIENT') return '/client/home';
  return '/dashboard';
};
const dashboardNavOptionsFor = () => undefined;

const preferencesPathFor = (role) => {
  if (role === 'VENDOR') return '/vendor/profile';
  if (role === 'ADMIN') return '/admin/settings';
  if (role === 'CLIENT') return '/client/settings';
  return '/dashboard';
};
const preferencesNavOptionsFor = () => undefined;

export default function Navbar({ dark, setDark, user, handleLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setDropdownOpen(false);
  }, [location]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.user-dropdown-container')) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header className={`navbar ${(!isHome || scrolled) ? 'navbar-scrolled' : ''}`}>
        <div className="navbar-container container">
          
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <img src="/logo.png" alt="E-IHUZE" className="logo-img" />
            <div className="logo-tagline">
              <span className="tagline-brand"><span className="text-green-e">E</span>-IHUZE</span>
              <span className="tagline-main">CONNECT • <span className="text-green">BOOK</span> • GROW</span>
              <span className="tagline-sub">All Services. One Place</span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="navbar-links">
            <Link to="/" className="nav-link">Home</Link>
            <a href="/#about" className="nav-link">Features</a>
            <a href="/#section-steps" className="nav-link">How it works</a>
            <a href="/#section-3" className="nav-link">Testimonials</a>
            {!user && (
              <Link to="/login" className="nav-link">Sign in</Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="navbar-actions">
            
            {/* Dark Mode Toggle */}
            <button 
              className="action-icon-btn theme-btn" 
              onClick={() => setDark(!dark)}
              aria-label="Toggle Theme"
            >
              {dark ? (
                <Sun size={20} className="icon-3d text-orange" />
              ) : (
                <Moon size={20} className="icon-3d" />
              )}
            </button>

            {/* CTA Button / User Profile Dropdown */}
            {user && user.email ? (
              <div className="user-dropdown-container">
                <div 
                  className={`user-profile-badge ${dropdownOpen ? 'active' : ''}`} 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  <div className="badge-avatar">
                    <img src={getAvatarUrl(user.email || user.full_name)} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
                  </div>
                  <span>{user.full_name || 'My Account'}</span>
                  <span className="dropdown-caret">▾</span>
                </div>
                
                {dropdownOpen && (
                  <div className="user-dropdown-menu glass">
                    <div className="dropdown-header-info">
                      <strong>{user.full_name}</strong>
                      <p>{user.email}</p>
                      <span className="dropdown-role-label">{user.role}</span>
                    </div>
                    <hr className="dropdown-divider" />
                    
                    <div
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate(dashboardPathFor(user.role), dashboardNavOptionsFor(user.role));
                      }}
                      className="dropdown-item-link"
                    >
                      <Layout size={14} />
                      <span>My Dashboard</span>
                    </div>

                    <div
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate(preferencesPathFor(user.role), preferencesNavOptionsFor(user.role));
                      }}
                      className="dropdown-item-link"
                    >
                      <Settings size={14} />
                      <span>Profile Preferences</span>
                    </div>
                    
                    <hr className="dropdown-divider" />
                    
                    <div 
                      onClick={() => { setDropdownOpen(false); handleLogout(); }} 
                      className="dropdown-item-link logout"
                    >
                      <LogOut size={14} />
                      <span>Logout</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => navigate('/login')} className="btn btn-primary nav-cta">
                Get Started
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button 
              className="mobile-menu-btn" 
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu size={24} className="icon-3d" />
            </button>

          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            className="mobile-menu-overlay glass"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
          >
            <button className="mobile-close-btn" onClick={() => setMenuOpen(false)}>
              <X size={32} />
            </button>
            <nav className="mobile-links" onClick={() => setMenuOpen(false)}>
              <Link to="/" className="mobile-link">Home</Link>
              <a href="/#about" className="mobile-link">Features</a>
              <a href="/#section-steps" className="mobile-link">How it works</a>
              <a href="/#section-3" className="mobile-link">Testimonials</a>
              {user && user.email ? (
                <>
                  <Link to={dashboardPathFor(user.role)} className="mobile-link">Dashboard</Link>
                  <span
                    onClick={() => {
                      navigate(preferencesPathFor(user.role), preferencesNavOptionsFor(user.role));
                      setMenuOpen(false);
                    }}
                    className="mobile-link"
                  >
                    Preferences
                  </span>
                  <span onClick={handleLogout} className="mobile-link logout-mobile">
                    Logout
                  </span>
                </>
              ) : (
                <Link to="/login" className="mobile-link">Sign in</Link>
              )}
              {!(user && user.email) && (
                <button onClick={() => navigate('/login')} className="btn btn-primary mobile-cta mt-4">
                  Get Started
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
