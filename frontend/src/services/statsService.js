import api from './api';

export const statsService = {
  getRepoStats: (repoId) => api.get(`/stats/repo/${repoId}`),
  getUserStats: () => api.get('/stats/user/me'),
};
