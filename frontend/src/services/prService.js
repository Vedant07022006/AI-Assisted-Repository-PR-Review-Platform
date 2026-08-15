import api from './api';

export const prService = {
  create: (fileId, data) => api.post(`/pr/file/${fileId}`, data),
  review: (prId, data) => api.patch(`/pr/${prId}/review`, data),
  getByRepo: (repoId) => api.get(`/pr/repo/${repoId}`),
};
