import axios from 'axios';

const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL, withCredentials: true });

api.interceptors.response.use(
  response => response,
  error => {
    const publicAuthEndpoints = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password', '/auth/verify-email'];
    const isPublicAuthRequest = publicAuthEndpoints.some(endpoint => error.config?.url?.includes(endpoint));

    // Redirect expired protected sessions only. A failed login must stay on the
    // login page so the component can display the server's error message.
    if (typeof window !== 'undefined' && error.response?.status === 401 && !isPublicAuthRequest) {
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
