import api from './api';

export const searchService = {
  global: (q) => api.get(`/search?q=${encodeURIComponent(q)}`),
  repos: (q) => api.get(`/search/repos?q=${encodeURIComponent(q)}`),
  users: (q) => api.get(`/search/users?q=${encodeURIComponent(q)}`),
  files: (q, repoId) => {
    let url = `/search/files?q=${encodeURIComponent(q)}`;
    if (repoId) url += `&repoId=${repoId}`;
    return api.get(url);
  },
  pullRequests: (q, repoId, status) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (repoId) params.set('repoId', repoId);
    if (status) params.set('status', status);
    return api.get(`/search/prs?${params.toString()}`);
  },
};
