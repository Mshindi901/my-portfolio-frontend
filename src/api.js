import axios from "axios";

const API_ROOT = (
  import.meta.env.VITE_API_URL ||
  "https://my-portfolio-backend-7s4j.onrender.com"
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: `${API_ROOT}/api`,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("portfolio_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getErrorMessage(error) {
  return error.response?.data?.message || error.message || "Something went wrong.";
}
