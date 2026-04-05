# Vue3 Starter Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the starter so every pattern (auth, layout, service, locale) has one concrete, minimal, deleteable example.

**Architecture:** JWT access token in Pinia memory + refresh token in httpOnly cookie. Axios interceptors attach the token and handle 401 refresh automatically. Service modules are factory functions that receive the axios instance via `ServiceContext`.

**Tech Stack:** Vue 3, TypeScript, Vite 7, Pinia, Vue Router 4, Axios, Tailwind CSS v4, vue-i18n 11

> **Note:** This project has no test framework configured. Verification for each task is done via `pnpm build` (strict TypeScript compilation) and manual browser check where noted.

---

## File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `.env.example` | Create | Document required env vars |
| `src/services/auth.ts` | Create | Auth service module (login, logout, refresh) |
| `src/services/index.ts` | Modify | Add interceptors, wire auth module |
| `src/layouts/AuthLayout.vue` | Create | Minimal layout for auth pages (no nav) |
| `src/router/layouts.ts` | Modify | Register AuthLayout |
| `src/views/auth/Login.vue` | Create | Minimal login form example |
| `src/views/NotFound.vue` | Create | 404 catch-all page |
| `src/router/middleware/onlyAuth.ts` | Modify | Complete the TODO — real redirect |
| `src/router/index.ts` | Modify | Fix beforeEach pipeline, add meta.layout to all routes, add login + 404 routes |
| `src/composables/useLocale.ts` | Modify | Persist chosen locale to localStorage |

---

## Task 1: Add `.env.example`

**Files:**
- Create: `.env.example`

- [ ] **Step 1: Create the file**

```
VITE_API_BASE_URL=http://localhost:3000/api
```

- [ ] **Step 2: Commit**

```bash
git add .env.example
git commit -m "chore: add .env.example"
```

---

## Task 2: Create `services/auth.ts`

**Files:**
- Create: `src/services/auth.ts`
- Read first: `src/services/helper.ts` (ServiceContext type is defined there)

- [ ] **Step 1: Create the file**

```typescript
import type { ServiceContext } from "./helper";

export function createAuthService({ api }: ServiceContext) {
  return {
    login: (email: string, password: string) =>
      api.post<{ accessToken: string }>("/auth/login", { email, password }),

    logout: () => api.post("/auth/logout"),

    refresh: () => api.post<{ accessToken: string }>("/auth/refresh"),
  };
}
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/services/auth.ts
git commit -m "feat: add auth service module"
```

---

## Task 3: Update `services/index.ts` — interceptors + auth module

**Files:**
- Modify: `src/services/index.ts`

The request interceptor reads `userStore.token` and attaches it as a Bearer header.
The response interceptor catches 401s, calls `refresh()`, updates the token, and retries the original request once. If refresh also fails, it clears the user and redirects to `/login`.

`useUserStore()` is called **inside** each interceptor callback (not at module top level) so Pinia is guaranteed to be initialized when any request actually fires.

- [ ] **Step 1: Replace `src/services/index.ts` with the following**

```typescript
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
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/services/index.ts
git commit -m "feat: add axios interceptors and wire auth service module"
```

---

## Task 4: Create `layouts/AuthLayout.vue`

**Files:**
- Create: `src/layouts/AuthLayout.vue`

Minimal centered wrapper — no nav, no header/footer links. Used for Login and future auth pages.

- [ ] **Step 1: Create the file**

```vue
<template>
  <div class="min-h-screen flex items-center justify-center">
    <slot />
  </div>
</template>

<script lang="ts" setup></script>

<style></style>
```

- [ ] **Step 2: Commit**

```bash
git add src/layouts/AuthLayout.vue
git commit -m "feat: add AuthLayout for login and auth pages"
```

---

## Task 5: Register `AuthLayout` in `router/layouts.ts`

**Files:**
- Modify: `src/router/layouts.ts`

- [ ] **Step 1: Replace `src/router/layouts.ts` with the following**

```typescript
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import AuthLayout from "@/layouts/AuthLayout.vue";

export const APP_LAYOUT_COMPONENTS = {
  default: DefaultLayout,
  auth: AuthLayout,
};
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/router/layouts.ts src/layouts/AuthLayout.vue
git commit -m "feat: register AuthLayout in layout component map"
```

> Note: `AuthLayout.vue` may already be staged from Task 4 — git will include it if so.

---

## Task 6: Create `views/auth/Login.vue`

**Files:**
- Create: `src/views/auth/Login.vue`

Minimal login form that calls `service.modules.auth.login()`, stores the token, and redirects home. Shows an error message on failure.

- [ ] **Step 1: Create `src/views/auth/Login.vue`**

```vue
<template>
  <div class="w-full max-w-sm p-8 bg-white rounded shadow">
    <h1 class="text-xl font-semibold mb-6">Sign in</h1>

    <form @submit.prevent="handleSubmit">
      <div class="mb-4">
        <label class="block text-sm mb-1">Email</label>
        <input
          v-model="email"
          type="email"
          required
          class="w-full border px-3 py-2 rounded text-sm"
        />
      </div>

      <div class="mb-6">
        <label class="block text-sm mb-1">Password</label>
        <input
          v-model="password"
          type="password"
          required
          class="w-full border px-3 py-2 rounded text-sm"
        />
      </div>

      <p
        v-if="error"
        class="text-red-500 text-sm mb-4"
      >{{ error }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
      >
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/user";
import service from "@/services";

const router = useRouter();
const userStore = useUserStore();

const email = ref("");
const password = ref("");
const loading = ref(false);
const error = ref("");

async function handleSubmit() {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await service.modules.auth.login(email.value, password.value);
    userStore.setToken(data.accessToken);
    router.push("/");
  } catch {
    error.value = "Invalid email or password.";
  } finally {
    loading.value = false;
  }
}
</script>

<style></style>
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/views/auth/Login.vue
git commit -m "feat: add minimal Login view example"
```

---

## Task 7: Create `views/NotFound.vue`

**Files:**
- Create: `src/views/NotFound.vue`

- [ ] **Step 1: Create the file**

```vue
<template>
  <div class="min-h-screen flex flex-col items-center justify-center gap-4">
    <h1 class="text-4xl font-bold">404</h1>
    <p class="text-gray-500">Page not found.</p>
    <RouterLink
      to="/"
      class="text-blue-600 hover:underline text-sm"
    >
      Go home
    </RouterLink>
  </div>
</template>

<script lang="ts" setup></script>

<style></style>
```

- [ ] **Step 2: Commit**

```bash
git add src/views/NotFound.vue
git commit -m "feat: add NotFound (404) view"
```

---

## Task 8: Complete `onlyAuth` middleware

**Files:**
- Modify: `src/router/middleware/onlyAuth.ts`

- [ ] **Step 1: Replace `src/router/middleware/onlyAuth.ts` with the following**

```typescript
import type { NavigationGuard } from "vue-router";
import { useUserStore } from "@/stores/user";

const onlyAuth: NavigationGuard = (_to, _from, next) => {
  const userStore = useUserStore();
  if (!userStore.isAuthenticated) return next("/login");
  next();
};

export default onlyAuth;
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/router/middleware/onlyAuth.ts
git commit -m "feat: complete onlyAuth middleware — redirect to /login when unauthenticated"
```

---

## Task 9: Update `router/index.ts` — fix pipeline + add routes

**Files:**
- Modify: `src/router/index.ts`

Two fixes here:
1. **beforeEach pipeline bug:** The current code passes the same `next` to every middleware. If two middlewares both call `next()`, `next` fires twice. Fix: give each middleware its own `next` wrapper that either advances to the next middleware or redirects.
2. **Add `meta.layout` to all routes** so the layout system actually activates.
3. **Add `/login` route** with `auth` layout and no middleware.
4. **Add catch-all `/:pathMatch(.*)*`** for 404.

- [ ] **Step 1: Replace `src/router/index.ts` with the following**

```typescript
import onlyAuth from "./middleware/onlyAuth";
import { definePath } from "./helper";
import {
  createRouter,
  createWebHistory,
  type NavigationGuard,
  type NavigationGuardNext,
  type RouteLocationNormalized,
} from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    definePath({
      path: "/",
      component: () => import("@/views/Home.vue"),
      meta: {
        layout: "default",
        middlewares: [onlyAuth],
      },
    }),
    definePath({
      path: "/about",
      component: () => import("@/views/About.vue"),
      meta: {
        layout: "default",
      },
    }),
    definePath({
      path: "/login",
      component: () => import("@/views/auth/Login.vue"),
      meta: {
        layout: "auth",
      },
    }),
    {
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/NotFound.vue"),
    },
  ],
});

// Middleware pipeline: each middleware gets its own next wrapper so only
// one call to the router's next() happens per navigation.
router.beforeEach(async (to, from, next) => {
  const middlewares = (to.meta?.middlewares ?? []) as NavigationGuard[];
  if (!middlewares.length) return next();

  const runMiddleware = async (index: number): Promise<void> => {
    if (index >= middlewares.length) return next();

    await middlewares[index](
      to,
      from,
      async (...args: Parameters<NavigationGuardNext>) => {
        if (args.length === 0) {
          await runMiddleware(index + 1);
        } else {
          next(...args);
        }
      },
    );
  };

  await runMiddleware(0);
});

export default router;
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: no TypeScript errors.

- [ ] **Step 3: Manual smoke check**

```bash
pnpm dev
```
- Open `http://localhost:5173/` — should redirect to `/login` (onlyAuth fires, token is null)
- Open `http://localhost:5173/about` — should load About page with default layout (nav visible)
- Open `http://localhost:5173/login` — should load Login page with auth layout (no nav)
- Open `http://localhost:5173/nonexistent` — should show 404 page

- [ ] **Step 4: Commit**

```bash
git add src/router/index.ts
git commit -m "feat: fix middleware pipeline, add meta.layout to routes, add login and 404 routes"
```

---

## Task 10: Persist locale in `useLocale.ts`

**Files:**
- Modify: `src/composables/useLocale.ts`

On init: read `app-locale` from localStorage and apply it. On `setLocale`: persist to localStorage.

- [ ] **Step 1: Replace `src/composables/useLocale.ts` with the following**

```typescript
import { useI18n } from "vue-i18n";
import type { Locale } from "@/types";

const LOCALE_KEY = "app-locale";

export function useLocale() {
  const { locale } = useI18n();

  const saved = localStorage.getItem(LOCALE_KEY) as Locale | null;
  if (saved) locale.value = saved;

  function setLocale(lang: Locale) {
    locale.value = lang;
    localStorage.setItem(LOCALE_KEY, lang);
  }

  return { locale, setLocale };
}
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: no TypeScript errors.

- [ ] **Step 3: Manual smoke check**

```bash
pnpm dev
```
- Go to `/about`, open Home from nav → click TH button → refresh page → text should still be in Thai.

- [ ] **Step 4: Commit**

```bash
git add src/composables/useLocale.ts
git commit -m "feat: persist locale selection to localStorage"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task |
|---|---|
| `.env.example` | Task 1 |
| `services/auth.ts` with login/logout/refresh | Task 2 |
| Axios interceptors (attach token, 401 + retry) | Task 3 |
| `AuthLayout.vue` | Task 4 |
| Register AuthLayout in layouts map | Task 5 |
| `views/auth/Login.vue` minimal form | Task 6 |
| `views/NotFound.vue` | Task 7 |
| `onlyAuth` complete redirect | Task 8 |
| Fix beforeEach pipeline, add meta.layout, add routes | Task 9 |
| Locale persistence | Task 10 |

All spec requirements covered. No gaps.
