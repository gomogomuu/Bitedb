import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";

// Turns a stored image path into a URL the browser can load.
export function imageUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  if (BACKEND_URL) return `${BACKEND_URL}${path}`;
  return path.startsWith("/") ? path : `/${path}`;
}

export default api;
