import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import './index.css';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import VendorPublicProfile from './pages/public/VendorPublicProfile';

// Vendor dashboard
import VendorLayout from './layouts/VendorLayout';
import VendorDashboardHome from './pages/vendor/VendorDashboardHome';
import VendorBookings from './pages/vendor/VendorBookings';
import VendorServices from './pages/vendor/VendorServices';
import VendorCalendar from './pages/vendor/VendorCalendar';
import VendorMessages from './pages/vendor/VendorMessages';
import VendorReviews from './pages/vendor/VendorReviews';
import VendorEarnings from './pages/vendor/VendorEarnings';
import VendorAnalytics from './pages/vendor/VendorAnalytics';
import VendorPayouts from './pages/vendor/VendorPayouts';
import VendorFreelancers from './pages/vendor/VendorFreelancers';
import VendorProfile from './pages/vendor/VendorProfile';
import VendorSettings from './pages/vendor/VendorSettings';

// Admin dashboard
import AdminLayout from './layouts/AdminLayout';
import AdminDashboardHome from './pages/admin/AdminDashboardHome';
import AdminUsers from './pages/admin/AdminUsers';
import AdminFreelancers from './pages/admin/AdminFreelancers';
import AdminClients from './pages/admin/AdminClients';
import AdminServices from './pages/admin/AdminServices';
import AdminBookings from './pages/admin/AdminBookings';
import AdminEarnings from './pages/admin/AdminEarnings';
import AdminPayouts from './pages/admin/AdminPayouts';
import AdminTransactions from './pages/admin/AdminTransactions';
import AdminReviews from './pages/admin/AdminReviews';
import AdminMessages from './pages/admin/AdminMessages';
import AdminDisputes from './pages/admin/AdminDisputes';
import AdminReports from './pages/admin/AdminReports';
import AdminSubscriptions from './pages/admin/AdminSubscriptions';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminSystemLogs from './pages/admin/AdminSystemLogs';
import AdminCMS from './pages/admin/AdminCMS';
import AdminSettings from './pages/admin/AdminSettings';
import AdminAddVendor from './pages/admin/AdminAddVendor';

// Client dashboard
import ClientLayout from './layouts/ClientLayout';
import ClientHome from './pages/client/ClientHome';
import ClientBookings from './pages/client/ClientBookings';
import ClientMessages from './pages/client/ClientMessages';
import ClientFavorites from './pages/client/ClientFavorites';
import ClientReviews from './pages/client/ClientReviews';
import ClientWallet from './pages/client/ClientWallet';
import ClientSettings from './pages/client/ClientSettings';

// Legacy /dashboard fallback — several places (role-guard redirects, Navbar helpers,
// ServiceDetailPage) still land here for an unrecognized/missing role. Route each
// known role to its real dashboard; anything else goes to /login.
function DashboardRedirect({ user }) {
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'VENDOR') return <Navigate to="/vendor/dashboard" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'CLIENT') return <Navigate to="/client/home" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed && parsed.email) {
          return parsed;
        }
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    return null;
  });

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }, [dark]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const showHeaderFooter =
    location.pathname !== '/login' &&
    location.pathname !== '/dashboard' &&
    !location.pathname.startsWith('/vendor') &&
    !location.pathname.startsWith('/vendors/') &&
    !location.pathname.startsWith('/admin') &&
    !location.pathname.startsWith('/client');

  return (
    <div className="app-container">
      {showHeaderFooter && (
        <Navbar dark={dark} setDark={setDark} user={user} handleLogout={handleLogout} />
      )}

      <Routes>
        <Route path="/" element={<LandingPage dark={dark} />} />
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/services" element={<ServicesPage user={user} />} />
        <Route path="/services/:id" element={<ServiceDetailPage user={user} />} />
        <Route path="/vendors/:id" element={<VendorPublicProfile user={user} />} />
        <Route path="/dashboard" element={<DashboardRedirect user={user} />} />

        <Route
          path="/vendor"
          element={<VendorLayout user={user} handleLogout={handleLogout} dark={dark} setDark={setDark} />}
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<VendorDashboardHome />} />
          <Route path="bookings" element={<VendorBookings />} />
          <Route path="services" element={<VendorServices />} />
          <Route path="calendar" element={<VendorCalendar />} />
          <Route path="messages" element={<VendorMessages user={user} />} />
          <Route path="reviews" element={<VendorReviews />} />
          <Route path="earnings" element={<VendorEarnings dark={dark} />} />
          <Route path="analytics" element={<VendorAnalytics dark={dark} />} />
          <Route path="payouts" element={<VendorPayouts />} />
          <Route path="freelancers" element={<VendorFreelancers />} />
          <Route path="profile" element={<VendorProfile />} />
          <Route path="settings" element={<VendorSettings user={user} handleLogout={handleLogout} />} />
        </Route>

        <Route
          path="/admin"
          element={<AdminLayout user={user} handleLogout={handleLogout} dark={dark} setDark={setDark} />}
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardHome dark={dark} />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="freelancers" element={<AdminFreelancers />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="earnings" element={<AdminEarnings />} />
          <Route path="payouts" element={<AdminPayouts />} />
          <Route path="transactions" element={<AdminTransactions />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="disputes" element={<AdminDisputes />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="logs" element={<AdminSystemLogs />} />
          <Route path="cms" element={<AdminCMS />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="add-vendor" element={<AdminAddVendor />} />
        </Route>

        <Route
          path="/client"
          element={<ClientLayout user={user} handleLogout={handleLogout} dark={dark} setDark={setDark} />}
        >
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<ClientHome />} />
          <Route path="bookings" element={<ClientBookings />} />
          <Route path="messages" element={<ClientMessages user={user} />} />
          <Route path="favorites" element={<ClientFavorites />} />
          <Route path="reviews" element={<ClientReviews />} />
          <Route path="wallet" element={<ClientWallet />} />
          <Route path="settings" element={<ClientSettings user={user} handleLogout={handleLogout} />} />
        </Route>
      </Routes>

      {showHeaderFooter && <Footer />}
    </div>
  );
}
