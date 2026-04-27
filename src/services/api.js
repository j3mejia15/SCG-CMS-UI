import axios from 'axios';

// Use the full API URL
const API_URL = 'https://g7dg8346l5.execute-api.us-east-2.amazonaws.com/dev';

const api = axios.create({
  baseURL: API_URL
});

// Add request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('scg_cms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  login: async (credentials) => {
    try {
      const response = await axios.post(`${API_URL}/oauth/token`, new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret
      }), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });
      console.log('Login response:', response);
      return response.data;
    } catch (error) {
      console.error('Login error details:', error.response?.data);
      throw error;
    }
  }
};

export const claims = {
  list: () => api.get('/api/claims'),
  create: (claim) => api.post('/api/claims', claim),
  get: (id) => api.get(`/api/claims/${id}`),
  createAssignment: (claimId, assignment) => 
    api.post(`/api/claims/${claimId}/assignments`, assignment)
};

export default api;