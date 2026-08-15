import api from './api';

export const activityService = {
  getRepoActivity: (repoId, page = 1, limit = 20) =>
    api.get(`/activity/repo/${repoId}?page=${page}&limit=${limit}`),
  getMyActivity: (page = 1, limit = 20) =>
    api.get(`/activity/me?page=${page}&limit=${limit}`),
};
