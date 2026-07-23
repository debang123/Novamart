import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

export function imageSrc(path) {
  if (!path) return 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&q=80';
  if (path.startsWith('http')) return path;
  return path.startsWith('/') ? path : `/${path}`;
}
