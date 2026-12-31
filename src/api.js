import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export async function loadState() {
  const { data } = await api.get('/state');
  return data;
}

export async function runAction(name, body) {
  const { data } = await api.post('/actions/' + name, body);
  return data;
}

export function apiError(error) {
  return error.response?.data?.error || error.message || 'API indisponible';
}
