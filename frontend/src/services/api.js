import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

// Dashboard API
export const dashboardApi = {
  getStats: async () => {
    const res = await apiClient.get('/dashboard/stats');
    return res.data.data;
  },
};

// Customers API
export const customerApi = {
  getAll: async (search = '') => {
    const params = search.trim() ? { search: search.trim() } : {};
    const res = await apiClient.get('/customers', { params });
    return res.data.data;
  },
  getById: async (id) => {
    const res = await apiClient.get(`/customers/${id}`);
    return res.data.data;
  },
  create: async (payload) => {
    const res = await apiClient.post('/customers', payload);
    return res.data.data;
  },
  update: async (id, payload) => {
    const res = await apiClient.put(`/customers/${id}`, payload);
    return res.data.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/customers/${id}`);
    return res.data.data;
  },
};

// Tickets API
export const ticketApi = {
  getAll: async ({ search = '', status = '', priority = '', customer_id = '' } = {}) => {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (status) params.status = status;
    if (priority) params.priority = priority;
    if (customer_id) params.customer_id = customer_id;
    const res = await apiClient.get('/tickets', { params });
    return res.data.data;
  },
  getById: async (id) => {
    const res = await apiClient.get(`/tickets/${id}`);
    return res.data.data;
  },
  create: async (payload) => {
    const res = await apiClient.post('/tickets', payload);
    return res.data.data;
  },
  update: async (id, payload) => {
    const res = await apiClient.put(`/tickets/${id}`, payload);
    return res.data.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/tickets/${id}`);
    return res.data.data;
  },
};

export default apiClient;
