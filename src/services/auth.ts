import type { ServiceContext } from "./helper";

export function createAuthService({ api }: ServiceContext) {
  return {
    login: (email: string, password: string) =>
      api.post<{ accessToken: string }>("/auth/login", { email, password }),

    logout: () => api.post("/auth/logout"),

    refresh: () => api.post<{ accessToken: string }>("/auth/refresh"),
  };
}
