import api from './api';

export const fileService = {
  create: (repoId, data) => api.post(`/files/${repoId}`, data),
  getByRepo: (repoId) => api.get(`/files/${repoId}`),
  getById: (fileId) => api.get(`/files/file/${fileId}`),
  update: (fileId, data) => api.patch(`/files/file/${fileId}`, data),
  delete: (fileId) => api.delete(`/files/file/${fileId}`),
};
