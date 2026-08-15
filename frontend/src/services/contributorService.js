import api from './api';

export const contributorService = {
  add: (repoId, data) => api.post(`/repos/${repoId}/contributors`, data),
  invite: (repoId, data) => api.post(`/repos/${repoId}/contributors/invite`, data),
  acceptInvitation: (token) => api.post(`/repos/contributors/accept/${token}`),
  declineInvitation: (token) => api.post(`/repos/contributors/decline/${token}`),
  getPendingInvitations: (repoId) => api.get(`/repos/${repoId}/contributors/invitations`),
  cancelInvitation: (invitationId) => api.delete(`/repos/contributors/invitations/${invitationId}`),
  remove: (repoId, userId) => api.delete(`/repos/${repoId}/contributors/${userId}`),
  getAll: (repoId) => api.get(`/repos/${repoId}/contributors`),
};
