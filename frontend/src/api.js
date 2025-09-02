import axios from 'axios';
const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export function setToken(token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export const login = (email, password) => axios.post(`${BASE}/auth/login`, { email, password });
export const uploadScan = (formData) => axios.post(`${BASE}/scans/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getScans = () => axios.get(`${BASE}/scans/`);
export const getPdf = (id) => axios.get(`${BASE}/scans/${id}/pdf`, { responseType: 'blob' });
