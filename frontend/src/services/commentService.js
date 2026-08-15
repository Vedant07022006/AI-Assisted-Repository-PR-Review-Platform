import api from './api';

export const commentService = {
  add: (prId, data) => api.post(`/pr/${prId}/comments`, data),
  getByPR: (prId) => api.get(`/pr/${prId}/comments`),
  edit: (commentId, data) => api.patch(`/pr/comments/${commentId}`, data),
  delete: (commentId) => api.delete(`/pr/comments/${commentId}`),
};
