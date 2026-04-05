import axios from "axios";
import { useUserStore } from "@/stores/user";
import router from "@/router";
import { createAuthService } from "./auth";
import type { ServiceContext } from "./helper";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const userStore = useUserStore();
  if (userStore.token) {
    config.headers.Authorization = `Bearer ${userStore.token}`;
  }
  return config;
});

// Handle 401: attempt token refresh once, then redirect to login
let isRefreshing = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry && !isRefreshing) {
      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post<{ accessToken: string }>("/auth/refresh");
        const userStore = useUserStore();
        userStore.setToken(data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch {
        const userStore = useUserStore();
        userStore.logout();
        router.push("/login");
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

const context: ServiceContext = { api };

export default {
  raw: api,
  modules: {
    auth: createAuthService(context),
    // add more modules here: e.g. users: createUsersService(context)
  },
};
