import axios from "axios";
import { useAuthStore } from "../store/authStore";

const api = axios.create({
  baseURL: "https://www.themealdb.com/api/json/v1/1",
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const { token, isExpired, logout } = useAuthStore.getState();

    if (token) {
      if (isExpired()) {
        console.log("🔴 Token expired inside axios → logout()");
        await logout();
        throw new axios.Cancel("Session expired. Logging out.");
      }

      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { logout } = useAuthStore.getState();

    if (error?.response?.status === 401) {
      console.log("🔴 401 Unauthorized → auto logout");
      await logout();
    }

    return Promise.reject(error);
  }
);

export default api;

