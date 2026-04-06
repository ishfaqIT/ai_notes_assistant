import axios from 'axios';

const envBase = import.meta.env.VITE_API_BASE_URL;
const baseURL = envBase
  ? `${String(envBase).replace(/\/$/, '')}/api`
  : '/api';

const API = axios.create({ baseURL, timeout: 60000 });

/** User-facing text when the API is unreachable (backend down, wrong URL, preview without proxy). */
export function apiErrorMessage(err) {
  if (!err) return 'Something went wrong';
  const dataMsg = err.response?.data?.message;
  if (dataMsg) return dataMsg;
  const code = err.code;
  const msg = err.message || '';
  if (
    code === 'ERR_NETWORK' ||
    code === 'ECONNABORTED' ||
    msg === 'Network Error' ||
    /Network Error/i.test(msg)
  ) {
    return 'Cannot reach the API. Start the backend: cd backend → npm start (leave it running on port 5000). Use the app at http://localhost:5173 with npm run dev (not file preview unless proxy is set).';
  }
  return msg || 'Request failed';
}

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const createCheckoutSession = (priceId) =>
  API.post('/payment/checkout', priceId != null ? { priceId } : {});

export default API;
