# Vue3 Starter — Completion Design

**Date:** 2026-04-05  
**Goal:** Complete the starter so every pattern (auth, CRUD, layout, service) has one concrete, minimal, deleteable example.  
**Audience:** Personal boilerplate — optimize for fast project starts, not documentation.

---

## Context

The starter already has a solid skeleton:
- Vue 3 + TypeScript + Vite 7
- Pinia user store (token, profile, isAuthenticated)
- Layout system via `route.meta.layout` → component map
- Router middleware pipeline (`meta.middlewares[]`) with `definePath()` helper
- Vue-i18n (EN + TH), Tailwind v4, Iconify, Axios service skeleton

Gaps being filled by this work: real auth flow, axios interceptors, example service module, layout wiring, 404 page, locale persistence.

---

## File Structure Changes

Only additions and modifications — nothing deleted.

```
src/
├── layouts/
│   ├── DefaultLayout.vue      (exists — add meta.layout wiring note)
│   └── AuthLayout.vue         (NEW — minimal, no nav, just <slot />)
│
├── views/
│   ├── Home.vue               (exists)
│   ├── About.vue              (exists)
│   ├── auth/
│   │   └── Login.vue          (NEW — minimal login form example)
│   └── NotFound.vue           (NEW — 404)
│
├── services/
│   ├── index.ts               (MODIFY — add interceptors)
│   ├── helper.ts              (exists — no change)
│   └── auth.ts                (NEW — login, logout, refresh)
│
├── router/
│   ├── index.ts               (MODIFY — fix beforeEach, add routes with meta.layout)
│   ├── layouts.ts             (MODIFY — add AuthLayout)
│   ├── helper.ts              (exists — no change)
│   └── middleware/
│       └── onlyAuth.ts        (MODIFY — complete TODO)
│
└── composables/
    └── useLocale.ts           (MODIFY — add localStorage persistence)

.env.example                   (NEW — committed to git)
```

---

## Auth Flow

**Strategy:** JWT access token in memory (Pinia) + refresh token in httpOnly cookie.

### Login
1. `Login.vue` calls `service.modules.auth.login(email, password)`
2. `POST /auth/login` — server sets httpOnly refresh token cookie, returns `{ accessToken }`
3. `userStore.setToken(accessToken)` + `userStore.setProfile(profile)`
4. `router.push('/')`

### Protected Routes
`onlyAuth` middleware checks `userStore.isAuthenticated`. If false → `next('/login')`.

### Axios Interceptors (in `services/index.ts`)

**Request interceptor:**
- Reads `userStore.token` and attaches `Authorization: Bearer <token>` header.

**Response interceptor (401 handling):**
1. On 401, call `service.modules.auth.refresh()` → `POST /auth/refresh` (cookie sent automatically by browser).
2. Server returns `{ accessToken }` → `userStore.setToken(newToken)`.
3. Retry the original request once with the new token.
4. If refresh also fails → `userStore.logout()` → `router.push('/login')`.

### Logout
1. `service.modules.auth.logout()` → `POST /auth/logout` (server clears cookie)
2. `userStore.logout()` → clears token + profile from memory
3. `router.push('/login')`

### On Page Refresh
Access token is gone (memory only). The starter does **not** auto-refresh on load — decide per project whether to call `refresh()` in `main.ts` or `App.vue`.

---

## Service Modules Pattern

`ServiceContext` (already in `services/helper.ts`) is the shared type:
```typescript
export type ServiceContext = {
  api: ReturnType<typeof axios.create>
}
```

Each module is a factory function:
```typescript
// services/auth.ts
export function createAuthService({ api }: ServiceContext) {
  return {
    login: (email: string, password: string) =>
      api.post<{ accessToken: string }>('/auth/login', { email, password }),
    logout: () => api.post('/auth/logout'),
    refresh: () => api.post<{ accessToken: string }>('/auth/refresh'),
  }
}
```

`services/index.ts` wires it all:
```typescript
export default {
  raw: api,
  modules: {
    auth: createAuthService({ api }),
    // add: users: createUsersService({ api }),
  }
}
```

Usage from components or stores:
```typescript
import service from '@/services'
const { data } = await service.modules.auth.login(email, password)
```

---

## Router Wiring

### Route definitions (router/index.ts)
Every route gets an explicit `meta.layout`:
```typescript
definePath({ path: '/',       component: Home,     meta: { layout: 'default', middlewares: [onlyAuth] } })
definePath({ path: '/about',  component: About,    meta: { layout: 'default' } })
definePath({ path: '/login',  component: Login,    meta: { layout: 'auth' } })
{ path: '/:pathMatch(.*)*',   component: NotFound }   // catch-all, no layout needed
```

### layouts.ts
```typescript
export const APP_LAYOUT_COMPONENTS = {
  default: DefaultLayout,
  auth: AuthLayout,
}
```

### beforeEach fix
Current bug: `next()` is only called when there are no middlewares. If a middleware calls `next()` internally, the outer `else` never fires — but if a middleware does NOT call `next()` (e.g. redirects), double-next is avoided. The fix ensures the guard always resolves:

```typescript
router.beforeEach(async (to, from, next) => {
  const middlewares = to.meta?.middlewares as NavigationGuard[] | undefined
  if (!middlewares?.length) return next()
  for (const middleware of middlewares) {
    let resolved = false
    await new Promise<void>((resolve) => {
      middleware(to, from, (...args) => {
        resolved = true
        next(...args as [])
        resolve()
      })
    })
    if (!resolved) break
  }
})
```

---

## Layout System

`App.vue` already reads `route.meta.layout` and resolves the component from `APP_LAYOUT_COMPONENTS`. No changes needed there.

- **DefaultLayout** — header with nav links, `<slot />`, footer.
- **AuthLayout** — minimal wrapper, no nav, just centers the `<slot />`. Used for Login (and future Register/Forgot Password).

---

## useLocale — Persistence

Read on init, write on change:
```typescript
const LOCALE_KEY = 'app-locale'

export function useLocale() {
  const { locale } = useI18n()

  // restore on composable init
  const saved = localStorage.getItem(LOCALE_KEY) as Locale | null
  if (saved) locale.value = saved

  function setLocale(lang: Locale) {
    locale.value = lang
    localStorage.setItem(LOCALE_KEY, lang)
  }

  return { locale, setLocale }
}
```

---

## .env.example

Committed to git. Mirrors `.env` with placeholder values so collaborators (or future-you) know what variables are needed:
```
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## What Is NOT Included

- Auto-refresh on page load — decide per project
- Register / Forgot Password views — delete Login.vue pattern and add your own
- Any real UI styling on Login.vue — minimal functional only
- Pinia persistence plugin — not needed; token is intentionally ephemeral
