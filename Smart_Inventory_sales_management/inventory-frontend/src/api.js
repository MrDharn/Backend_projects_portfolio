const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok || data?.status === 'failed') {
    if (res.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

// Find the first array in a response, whatever key the backend puts it under.
export function items(res) {
  if (Array.isArray(res)) return res;
  if (!res || typeof res !== 'object') return [];
  for (const v of Object.values(res)) {
    if (Array.isArray(v)) return v;
  }
  for (const v of Object.values(res)) {
    if (v && typeof v === 'object') {
      for (const w of Object.values(v)) if (Array.isArray(w)) return w;
    }
  }
  return [];
}

// Find the main object in a response.
export function one(res) {
  if (!res || typeof res !== 'object') return res;
  if (res.data && typeof res.data === 'object') return res.data;
  const nested = Object.values(res).find((v) => v && typeof v === 'object' && !Array.isArray(v));
  return nested || res;
}

export function decodeJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return {};
  }
}
