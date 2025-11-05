const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, opts = {}) {
  opts.headers = opts.headers || {};
  const token = localStorage.getItem('ss_token');
  if (token) opts.headers['Authorization'] = 'Bearer ' + token;
  opts.headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, opts);
  const text = await res.text();

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
