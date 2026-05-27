const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = BASE_URL + endpoint;
  const config = { headers: { 'Content-Type': 'application/json' }, ...options };

  const response = await fetch(url, config);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'HTTP ' + response.status);
  }
  return response.json();
}

export const api = {
  getDevices: (params = {}) => request('/devices?' + new URLSearchParams(params).toString()),
  getDevice: (id) => request('/devices/' + id),
  createDevice: (data) => request('/devices', { method: 'POST', body: JSON.stringify(data) }),
  updateDevice: (id, data) => request('/devices/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDevice: (id) => request('/devices/' + id, { method: 'DELETE' }),
  getProjects: () => request('/projects'),
  createProject: (data) => request('/projects', { method: 'POST', body: JSON.stringify(data) }),
  getSites: () => request('/sites'),
  getAuditLog: (params = {}) => request('/audit?' + new URLSearchParams(params).toString()),
  getStats: () => request('/stats'),
};
