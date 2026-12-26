const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('freshroute_token');

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
};

export const uploadApi = {
  getPresignedUrl: (fileName, fileType) =>
    request('/uploads/presigned-url', {
      method: 'POST',
      body: JSON.stringify({ fileName, fileType }),
    }),
};

export const donationApi = {
  create: (payload) =>
    request('/donations', { method: 'POST', body: JSON.stringify(payload) }),
  list: (filters = {}) => {
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, v]) => v)
    ).toString();
    return request(`/donations${params ? `?${params}` : ''}`);
  },
  getMine: () => request('/donations/my'),
  getById: (id) => request(`/donations/${id}`),
};

export const requestApi = {
  create: (donationId, requested_qty) =>
    request(`/donations/${donationId}/requests`, {
      method: 'POST',
      body: JSON.stringify({ requested_qty: Number(requested_qty) }),
    }),
  list: () => request('/requests'),
  approve: (id) => request(`/requests/${id}/approve`, { method: 'PATCH' }),
  reject: (id) => request(`/requests/${id}/reject`, { method: 'PATCH' }),
  assignVolunteer: (id, volunteer_id) =>
    request(`/requests/${id}/assign-volunteer`, {
      method: 'PATCH',
      body: JSON.stringify({ volunteer_id: Number(volunteer_id) }),
    }),
  markCollected: (id) => request(`/requests/${id}/collect`, { method: 'PATCH' }),
  confirmReceipt: (id, final_qty) =>
    request(`/requests/${id}/confirm-receipt`, {
      method: 'PATCH',
      body: JSON.stringify({ final_qty: Number(final_qty) }),
    }),
};

export const notificationApi = {
  list: () => request('/notifications'),
  markAsRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
};
