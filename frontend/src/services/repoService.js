import api from './api';

export const repoService = {
  create: (data) => api.post('/repos', data),
  getAll: () => api.get('/repos'),
  getById: (repoId) => api.get(`/repos/${repoId}`),
  update: (repoId, data) => api.patch(`/repos/${repoId}`, data),
  delete: (repoId) => api.delete(`/repos/${repoId}`),
  getRules: (repoId) => api.get(`/repos/${repoId}/rules`),
};
