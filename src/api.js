const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/landing';
const BACKEND_BASE = 'http://localhost:8000/api';

// Landing Page endpoints
export const getLanding = () => fetch(`${BASE}/`).then(r => r.json());
export const searchServices = (q) => fetch(`${BASE}/search/?q=${encodeURIComponent(q)}`).then(r => r.json());
export const subscribeNewsletter = (email) =>
  fetch(`${BASE}/newsletter/subscribe/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  }).then(r => r.json());

// Auth & Users
export const login = (email, password) =>
  fetch(`${BACKEND_BASE}/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }).then(async r => {
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || data.non_field_errors || 'Invalid credentials');
    return data;
  });

export const registerClient = (userData) =>
  fetch(`${BACKEND_BASE}/auth/register/client/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  }).then(async r => {
    const data = await r.json();
    if (!r.ok) throw new Error(Object.values(data).flat().join(', '));
    return data;
  });

export const registerVendor = (userData) =>
  fetch(`${BACKEND_BASE}/auth/register/vendor/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  }).then(async r => {
    const data = await r.json();
    if (!r.ok) throw new Error(Object.values(data).flat().join(', '));
    return data;
  });

// ==========================================
// AUTO TOKEN REFRESH INTERCEPTOR FLOW
// ==========================================
export const refreshToken = async () => {
  const refresh = localStorage.getItem('refresh_token');
  if (!refresh) throw new Error('No refresh token available');

  const response = await fetch(`${BACKEND_BASE}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    // If refresh token is also expired or invalid, force logout
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Session expired. Please sign in again.');
  }

  const data = await response.json();
  localStorage.setItem('access_token', data.access);
  return data.access;
};

export const fetchWithAuth = async (url, options = {}, tokenOverride = null) => {
  let token = tokenOverride || localStorage.getItem('access_token');
  if (!token) {
    throw new Error('Authorization token is missing');
  }

  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`
  };

  let response = await fetch(url, { ...options, headers });

  // SimpleJWT returns 401 on expired tokens
  if (response.status === 401) {
    try {
      const newAccessToken = await refreshToken();
      const retryHeaders = {
        ...options.headers,
        'Authorization': `Bearer ${newAccessToken}`
      };
      response = await fetch(url, { ...options, headers: retryHeaders });
    } catch (refreshErr) {
      throw refreshErr;
    }
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Request failed');
  }
  return data;
};

// Authenticated User Profiles
export const getMe = (token) => fetchWithAuth(`${BACKEND_BASE}/auth/me/`, {}, token);

// Services Listings
export const getServices = (category = '') => {
  const url = category ? `${BACKEND_BASE}/services/?category=${category}` : `${BACKEND_BASE}/services/`;
  return fetch(url).then(r => r.json());
};

export const getServiceDetail = (id) =>
  fetch(`${BACKEND_BASE}/services/${id}/`).then(r => {
    if (!r.ok) throw new Error('Service not found');
    return r.json();
  });

// Bookings
export const createBooking = (bookingData, token) =>
  fetchWithAuth(`${BACKEND_BASE}/bookings/create/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bookingData),
  }, token);

export const getBookings = (token) => fetchWithAuth(`${BACKEND_BASE}/bookings/`, {}, token);

export const cancelBooking = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/bookings/${id}/cancel/`, { method: 'PATCH' }, token);

// Favorites
export const getFavoritesList = (token) => fetchWithAuth(`${BACKEND_BASE}/favorites/`, {}, token);

export const addFavorite = (serviceId, token) =>
  fetchWithAuth(`${BACKEND_BASE}/favorites/add/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service: serviceId }),
  }, token);

export const removeFavorite = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/favorites/${id}/remove/`, { method: 'DELETE' }, token);

// Reviews (client)
export const createReview = (data, token) =>
  fetchWithAuth(`${BACKEND_BASE}/reviews/create/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }, token);

export const getMyReviews = (token) => fetchWithAuth(`${BACKEND_BASE}/reviews/mine/`, {}, token);

// Wedding planning
export const createWeddingPlan = (data, token) =>
  fetchWithAuth(`${BACKEND_BASE}/wedding/plan/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }, token);

export const getWeddingPlans = (token) => fetchWithAuth(`${BACKEND_BASE}/wedding/plans/`, {}, token);

export const deleteWeddingPlan = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/wedding/plans/${id}/`, { method: 'DELETE' }, token);

export const searchWeddingVendors = ({ search = '', category = '', location = '', min_price = '', max_price = '', guests = '' } = {}) => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  if (location) params.set('location', location);
  if (min_price) params.set('min_price', min_price);
  if (max_price) params.set('max_price', max_price);
  if (guests) params.set('guests', guests);
  const qs = params.toString();
  return fetch(`${BACKEND_BASE}/wedding/search/${qs ? `?${qs}` : ''}`).then(r => r.json());
};

export const getCart = (token) => fetchWithAuth(`${BACKEND_BASE}/wedding/cart/`, {}, token);

export const addToCart = (serviceId, token) =>
  fetchWithAuth(`${BACKEND_BASE}/wedding/cart/add/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service: serviceId }),
  }, token);

export const removeFromCart = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/wedding/cart/${id}/remove/`, { method: 'DELETE' }, token);

export const getCartCount = (token) => fetchWithAuth(`${BACKEND_BASE}/wedding/cart/count/`, {}, token);

export const getVendorBookings = (token) => fetchWithAuth(`${BACKEND_BASE}/bookings/vendor/`, {}, token);

export const confirmBooking = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/bookings/${id}/confirm/`, {
    method: 'POST',
  }, token);

export const completeBooking = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/bookings/${id}/complete/`, {
    method: 'POST',
  }, token);

// Admin Panel APIs
export const getAdminDashboard = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/dashboard/`, {}, token);

export const getAdminUsers = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/users/`, {}, token);

export const activateUser = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/users/${id}/activate/`, {
    method: 'PATCH',
  }, token);

export const deactivateUser = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/users/${id}/deactivate/`, {
    method: 'PATCH',
  }, token);

export const getAdminVendors = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/freelancers/`, {}, token);

export const verifyVendor = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/freelancers/${id}/verify/`, {
    method: 'PATCH',
  }, token);

export const rejectVendor = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/freelancers/${id}/reject/`, {
    method: 'PATCH',
  }, token);

export const getAdminActivityLogs = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/activity/`, {}, token);

export const getAdminUserList = (token, { role = '', search = '' } = {}) => {
  const params = new URLSearchParams();
  if (role) params.set('role', role);
  if (search) params.set('search', search);
  const qs = params.toString();
  return fetchWithAuth(`${BACKEND_BASE}/admin/users/${qs ? `?${qs}` : ''}`, {}, token);
};

export const getAdminBookings = (token, status = '') =>
  fetchWithAuth(`${BACKEND_BASE}/admin/bookings/${status ? `?status=${status}` : ''}`, {}, token);

export const getAdminEarningsList = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/earnings/`, {}, token);

export const getAdminPayouts = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/payouts/`, {}, token);

export const approvePayout = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/payouts/${id}/approve/`, { method: 'PATCH' }, token);

export const rejectPayout = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/payouts/${id}/reject/`, { method: 'PATCH' }, token);

export const getAdminReviews = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/reviews/`, {}, token);

export const deleteAdminReview = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/reviews/${id}/`, { method: 'DELETE' }, token);

export const getAdminServices = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/services/`, {}, token);

export const deleteAdminService = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/services/${id}/`, { method: 'DELETE' }, token);

export const getAdminTransactions = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/transactions/`, {}, token);

export const getAdminReports = (token, { start = '', end = '' } = {}) => {
  const params = new URLSearchParams();
  if (start) params.set('start', start);
  if (end) params.set('end', end);
  const qs = params.toString();
  return fetchWithAuth(`${BACKEND_BASE}/admin/reports/${qs ? `?${qs}` : ''}`, {}, token);
};

export const getAdminSubscriptions = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/subscriptions/`, {}, token);

export const createAdminSubscription = (data, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/subscriptions/create/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }, token);

export const getAdminCoupons = (token) => fetchWithAuth(`${BACKEND_BASE}/admin/coupons/`, {}, token);

export const createAdminCoupon = (data, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/coupons/create/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }, token);

export const deleteAdminCoupon = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/admin/coupons/${id}/`, { method: 'DELETE' }, token);

// Disputes
export const getDisputes = (token) => fetchWithAuth(`${BACKEND_BASE}/disputes/`, {}, token);

export const resolveDispute = (id, resolution_note, token) =>
  fetchWithAuth(`${BACKEND_BASE}/disputes/${id}/resolve/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resolution_note }),
  }, token);

export const updateDisputeStatus = (id, status, token) =>
  fetchWithAuth(`${BACKEND_BASE}/disputes/${id}/status/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  }, token);

// Messages (admin oversight)
export const getAdminConversations = (token, search = '') =>
  fetchWithAuth(`${BACKEND_BASE}/messages/admin/${search ? `?search=${encodeURIComponent(search)}` : ''}`, {}, token);

export const getAdminConversationMessages = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/messages/admin/${id}/`, {}, token);

// Vendor Listings & Management
export const getVendorServices = (token) => fetchWithAuth(`${BACKEND_BASE}/services/mine/`, {}, token);

export const createVendorService = (serviceData, token) =>
  fetchWithAuth(`${BACKEND_BASE}/services/create/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(serviceData),
  }, token);

export const updateVendorService = (id, serviceData, token) =>
  fetchWithAuth(`${BACKEND_BASE}/services/${id}/update/`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(serviceData),
  }, token);

export const deleteVendorService = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/services/${id}/delete/`, {
    method: 'DELETE',
  }, token);

export const getVendorAnalytics = (token) => fetchWithAuth(`${BACKEND_BASE}/services/analytics/`, {}, token);

// Profiles Management
export const getClientProfile = (token) => fetchWithAuth(`${BACKEND_BASE}/users/client-profile/`, {}, token);
export const updateClientProfile = (profileData, token) =>
  fetchWithAuth(`${BACKEND_BASE}/users/client-profile/`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileData),
  }, token);

export const getVendorProfile = (token) => fetchWithAuth(`${BACKEND_BASE}/users/vendor-profile/`, {}, token);
export const updateVendorProfile = (profileData, token) =>
  fetchWithAuth(`${BACKEND_BASE}/users/vendor-profile/`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileData),
  }, token);

// Messaging
export const getConversations = (token, search = '') =>
  fetchWithAuth(`${BACKEND_BASE}/messages/${search ? `?search=${encodeURIComponent(search)}` : ''}`, {}, token);

export const getConversationMessages = (id, token) =>
  fetchWithAuth(`${BACKEND_BASE}/messages/${id}/`, {}, token);

export const sendMessage = (payload, token) =>
  fetchWithAuth(`${BACKEND_BASE}/messages/send/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, token);

export const getUnreadMessageCount = (token) =>
  fetchWithAuth(`${BACKEND_BASE}/messages/unread-count/`, {}, token);

// Notifications
export const getNotifications = (token) => fetchWithAuth(`${BACKEND_BASE}/notifications/`, {}, token);
export const getUnreadNotificationCount = (token) =>
  fetchWithAuth(`${BACKEND_BASE}/notifications/unread-count/`, {}, token);
export const markAllNotificationsRead = (token) =>
  fetchWithAuth(`${BACKEND_BASE}/notifications/read-all/`, { method: 'PATCH' }, token);

// Payouts / Earnings
export const getVendorEarnings = (token) => fetchWithAuth(`${BACKEND_BASE}/payouts/`, {}, token);

export const getVendorWithdrawals = (token) => fetchWithAuth(`${BACKEND_BASE}/payouts/withdrawals/`, {}, token);

export const requestWithdrawal = (payload, token) =>
  fetchWithAuth(`${BACKEND_BASE}/payouts/withdrawals/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, token);

// Vendor reviews (aggregate across all of the vendor's services)
export const getVendorReviews = (token, page = 1) =>
  fetchWithAuth(`${BACKEND_BASE}/reviews/vendor/?page=${page}`, {}, token);

// Calendar + dashboard summary
export const getVendorCalendar = (month, year, token) =>
  fetchWithAuth(`${BACKEND_BASE}/bookings/vendor/calendar/?month=${month}&year=${year}`, {}, token);

export const getVendorDashboardSummary = (token) =>
  fetchWithAuth(`${BACKEND_BASE}/bookings/vendor/dashboard/`, {}, token);

// Freelancers directory + public vendor profile (public, no auth)
export const browseVendors = ({ search = '', category = '', location = '' } = {}) => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  if (location) params.set('location', location);
  const qs = params.toString();
  return fetch(`${BACKEND_BASE}/services/vendors/${qs ? `?${qs}` : ''}`).then(r => r.json());
};

export const getVendorPublicProfile = (id) =>
  fetch(`${BACKEND_BASE}/services/vendors/${id}/profile/`).then(r => {
    if (!r.ok) throw new Error('Vendor not found');
    return r.json();
  });

export const uploadServiceImages = (id, files, isCover = false, token) => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('images', file);
  });
  formData.append('is_cover', isCover ? 'true' : 'false');
  
  return fetch(`${BACKEND_BASE}/services/${id}/images/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  }).then(async r => {
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || data.error || 'Failed to upload images');
    return data;
  });
};
