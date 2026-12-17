// Thin fetch wrapper: attaches the JWT, parses JSON, and throws a readable Error on failure.
const TOKEN_KEY = 'deploylog_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.errors?.map((e) => e.message).join('. ');
    const err = new Error(detail || data.message || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  list: (qs) => request(`/deployments?${qs}`),
  stats: () => request('/deployments/stats'),
  create: (b) => request('/deployments', { method: 'POST', body: b }),
  update: (id, b) => request(`/deployments/${id}`, { method: 'PUT', body: b }),
  remove: (id) => request(`/deployments/${id}`, { method: 'DELETE' }),
};
