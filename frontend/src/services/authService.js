import api from './api';

export const authService = {
  register: (data) => api.post('/users/register', data),
  verifyOtp: (data) => api.post('/users/verify-otp', data),
  login: (data) => api.post('/users/login', data),
  logout: () => api.post('/users/logout'),
  refreshToken: () => api.post('/users/refresh-token'),
  getCurrentUser: () => api.get('/users/current-user'),
  changePassword: (data) => api.post('/users/change-password', data),
  updateProfile: (data) => api.patch('/users/update-profile', data),
  addEmail: (data) => api.post('/users/add-email', data),
  verifyProfileEmail: (data) => api.post('/users/verify-profile-email', data),
  forgotPassword: (data) => api.post('/users/forgot-password', data),
  resetPassword: (token, data) => api.post(`/users/reset-password/${token}`, data),
};
