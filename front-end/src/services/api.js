import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  const publicEndpoints = ["login/", "register/"];

  if (token && !publicEndpoints.includes(config.url)) {
    config.headers.Authorization = `Token ${token}`;
  }

  return config;
});

export default api;