import axios from "axios";
import { useUserStore } from "@/stores/user";
import router from "@/router";
import { createAuthService } from "./auth";
import type { ServiceContext } from "./helper";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
  withCredentials: true,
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

// Handle 401: attempt token refresh once, then redirect to login.
// Parallel 401s are queued so only one refresh call is made.
let isRefreshing = false;
let pendingQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

function processQueue(token: string | null, error?: unknown) {
  pendingQueue.forEach(({ resolve, reject }) => {
    token ? resolve(token) : reject(error);
  });
  pendingQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Queue parallel 401s to retry once the refresh resolves
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          resolve: (token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          },
          reject,
        });
      });
    }

    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const { data } = await api.post<{ accessToken: string }>("/auth/refresh");
      const userStore = useUserStore();
      userStore.setToken(data.accessToken);
      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
      processQueue(data.accessToken);
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(null, refreshError);
      const userStore = useUserStore();
      userStore.logout();
      router.push("/login");
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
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
