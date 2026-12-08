const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// Normalize: ensure base URL does NOT end with /api so we can add it consistently
const BASE = API_BASE_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');

export const resolveApiUrl = (pathOrUrl) => {
  if (!pathOrUrl || /^(https?:|data:|blob:)/.test(pathOrUrl)) return pathOrUrl;
  return `${BASE}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
};

/**
 * Generic fetch wrapper.
 * Pass a Clerk token via the `token` option for authenticated requests.
 */
const request = async (endpoint, options = {}) => {
  const { token, ...fetchOptions } = options;
  const url = `${BASE}/api${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(fetchOptions.headers || {}),
  };

  const response = await fetch(url, { ...fetchOptions, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.response = { status: response.status, data };
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return { data };
};

export const apiService = {
  // ── Health ───────────────────────────────────────────────────────────────
  getHealth: () => request('/health'),

  // ── Team ─────────────────────────────────────────────────────────────────
  getTeam: ({ urls = false } = {}) => request(urls ? '/team?format=urls' : '/team'),
  saveTeam: (token, members, layout) =>
    request('/admin/team', { method: 'PUT', token, body: JSON.stringify({ members, layout }) }),

  // ── Users ────────────────────────────────────────────────────────────────
  syncUser: (token) => request('/users/sync', { method: 'POST', token }),

  // ── Tickets Catalogue ───────────────────────────────────────────────────
  getTickets: (token) => request('/tickets', { method: 'GET', token }),
  getMyTickets: (token) => request('/my-tickets', { method: 'GET', token }),

  // ── Student Eligibility ─────────────────────────────────────────────────
  getEligibilityStatus: (token) => request('/eligibility/me', { method: 'GET', token }),

  startEmailVerification: (token, payload) =>
    request('/eligibility/email/start', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  confirmEmailVerification: (token, payload) =>
    request('/eligibility/email/confirm', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  submitStudentIdEvidence: (token, payload) =>
    request('/eligibility/student-id', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  // ── Admin Authentication ──────────────────────────────────────────────────
  adminLogin: (email, password) =>
    request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  verifyAdminToken: (token) =>
    request('/admin/verify-token', {
      method: 'GET',
      token,
    }),

  // ── Admin Verifications ──────────────────────────────────────────────────
  getAdminVerifications: (token) =>
    request('/admin/verifications', {
      method: 'GET',
      token,
    }),

  reviewAdminVerification: (token, id, payload) =>
    request(`/admin/verifications/${id}/review`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  // ── Order Booking ───────────────────────────────────────────────────────
  createOrder: (token, payload) =>
    request('/orders', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  getOrderStatus: (token, orderId) =>
    request(`/orders/${orderId}`, {
      method: 'GET',
      token,
    }),

  getMyTickets: (token) =>
    request('/my-tickets', {
      method: 'GET',
      token,
    }),

  // ── Legacy Registrations ────────────────────────────────────────────────
  registerForEvent: (clerkToken) =>
    request('/registrations', {
      method: 'POST',
      token: clerkToken,
    }),
};

export default apiService;
