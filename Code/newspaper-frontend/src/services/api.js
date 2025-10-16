import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8090/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          toast.error('Unauthorized access. Please login again.');
          localStorage.removeItem('authToken');
          window.location.href = '/login';
          break;
        case 403:
          toast.error('Access forbidden.');
          break;
        case 404:
          toast.error('Resource not found.');
          break;
        case 500:
          toast.error('Internal server error. Please try again later.');
          break;
        default:
          toast.error(data.message || 'An error occurred.');
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const hawkerAPI = {
  getAll: () => api.get('/hawkers'),
  getById: (id) => api.get(`/hawkers/${id}`),
  create: (data) => api.post('/hawkers', data),
  update: (id, data) => api.put(`/hawkers/${id}`, data),
  updateStatus: (id, status) => api.patch(`/hawkers/${id}/status`, { status }),
  delete: (id) => api.delete(`/hawkers/${id}`),
  getCustomers: (id) => api.get(`/hawkers/${id}/customers`),
};

export const customerAPI = {
  getAll: () => api.get('/customers'),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
  assignHawker: (customerId, hawkerId) => api.post(`/customers/${customerId}/assign-hawker/${hawkerId}`),
  getSubscriptions: (id) => api.get(`/customers/${id}/subscriptions`),
};

export const newspaperAPI = {
  getAll: () => api.get('/newspapers'),
  getById: (id) => api.get(`/newspapers/${id}`),
  create: (data) => api.post('/newspapers', data),
  update: (id, data) => api.put(`/newspapers/${id}`, data),
  delete: (id) => api.delete(`/newspapers/${id}`),
  getSubscribers: (id) => api.get(`/newspapers/${id}/subscribers`),
};

export const subscriptionAPI = {
  getAll: () => api.get('/subscriptions'),
  getById: (id) => api.get(`/subscriptions/${id}`),
  create: (data) => api.post('/subscriptions', data),
  update: (id, data) => api.put(`/subscriptions/${id}`, data),
  delete: (id) => api.delete(`/subscriptions/${id}`),
  subscribe: (customerId, newspaperId, startDate, endDate) => 
    api.post('/subscriptions/subscribe', {
      customerId,
      newspaperId,
      startDate,
      endDate
    }),
};

export const billingAPI = {
  getAll: () => api.get('/bills'),
  getById: (id) => api.get(`/bills/${id}`),
  generateMonthlyBills: (yearMonth) => api.post(`/bills/generate/${yearMonth}`),
  markPaid: (id, paymentMode) => api.post(`/bills/${id}/mark-paid`, { paymentMode }),
  delete: (id) => api.delete(`/bills/${id}`),
  clearAll: () => api.delete('/bills/clear-all'),
  getByCustomer: (customerId) => api.get(`/bills/customer/${customerId}`),
  getByMonth: (yearMonth) => api.get(`/bills/month/${yearMonth}`),
  getUnpaid: () => api.get('/bills/unpaid'),
  getOverdue: () => api.get('/bills/overdue'),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRevenueChart: () => api.get('/dashboard/revenue-chart'),
  getRecentActivity: () => api.get('/dashboard/recent-activity'),
};

// Utility functions
export const handleApiError = (error, defaultMessage = 'An error occurred') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  return defaultMessage;
};

export const downloadFile = async (url, filename) => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    
    toast.success('File downloaded successfully!');
  } catch (error) {
    toast.error('Failed to download file.');
    throw error;
  }
};

export default api;
