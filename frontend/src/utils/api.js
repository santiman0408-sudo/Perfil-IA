const API_BASE = '/api';

export function useApi() {
  const token = localStorage.getItem('perfilia_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const get = async (path) => {
    const res = await fetch(`${API_BASE}${path}`, { headers });
    if (!res.ok) throw new Error((await res.json()).error || 'Error del servidor');
    return res.json();
  };

  const post = async (path, body) => {
    const res = await fetch(`${API_BASE}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
    if (!res.ok) throw new Error((await res.json()).error || 'Error del servidor');
    return res.json();
  };

  const put = async (path, body) => {
    const res = await fetch(`${API_BASE}${path}`, { method: 'PUT', headers, body: JSON.stringify(body) });
    if (!res.ok) throw new Error((await res.json()).error || 'Error del servidor');
    return res.json();
  };

  const del = async (path) => {
    const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE', headers });
    if (!res.ok) throw new Error((await res.json()).error || 'Error del servidor');
    return res.json();
  };

  return { get, post, put, del };
}
