
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
});

// Attach token only to admin API requests
api.interceptors.request.use((config) => {
  const url = config.url || '';

  if (url.startsWith('/admin/') &&
      !url.startsWith('/admin/auth/login')) {

    const token = sessionStorage.getItem('adminToken');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

// Handle expired admin sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';

    if (
      error.response?.status === 401 &&
      url.startsWith('/admin/') &&
      !url.startsWith('/admin/auth/login')
    ) {
      sessionStorage.removeItem('adminToken');
      sessionStorage.removeItem('adminLoggedIn');
      window.location.href = '/admin';
    }

    return Promise.reject(error);
  }
);

/** Turns an Axios error into { message, fields } for display. */
export function errorInfo(err) {
  const data = err?.response?.data;

  if (data) {
    return {
      message: data.message || 'Request failed',
      fields: data.errors || {}
    };
  }

  return {
    message: 'Cannot reach the server. Please try again in a moment.',
    fields: {}
  };
}

export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const telHref = (n = '') => {
  const d = n.replace(/\D/g, '');
  return `tel:+${d.length === 10 ? '91' + d : d}`;
};

export const waHref = (n = '', text = '') => {
  const d = n.replace(/\D/g, '');
  const full = d.length === 10 ? '91' + d : d;

  return `https://wa.me/${full}${text ? '?text=' + encodeURIComponent(text) : ''}`;
};

export default api;
