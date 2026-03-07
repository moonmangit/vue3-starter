# Project Guidelines — vue3-starter

## Tech Stack

| Layer           | Library                                                  |
| --------------- | -------------------------------------------------------- |
| Framework       | Vue 3.5 + TypeScript 5.9                                 |
| Build           | Vite 7 + `vue-tsc`                                       |
| Router          | vue-router 4 (HTML5 history)                             |
| State           | Pinia (Setup Store pattern)                              |
| i18n            | vue-i18n 11 (`legacy: false`)                            |
| CSS             | Tailwind CSS 4 (via `@tailwindcss/vite`, no config file) |
| Icons           | `@iconify/vue` — globally registered as `<AppIcon>`      |
| Linter          | ESLint 10 flat config                                    |
| Package manager | **pnpm** (always use `pnpm`, not npm/yarn)               |

## Build & Test Commands

```bash
pnpm dev          # Start dev server (Vite HMR)
pnpm build        # Type-check (vue-tsc) then bundle
pnpm preview      # Preview production build locally
pnpm lint         # Lint src/
pnpm lint:fix     # Auto-fix lint errors
```

## Architecture

```
src/
├── main.ts                      # App entry: registers plugins, global AppIcon component
├── App.vue                      # Root: dynamic layout via route.meta.layout
├── assets/
│   ├── i18n/                    # vue-i18n setup + locale JSON (en, th)
│   ├── router/                  # vue-router setup, helpers, middleware guards
│   └── style/                   # Global CSS, font-face, Noto fonts
├── components/
│   ├── layouts/                 # Shell layouts (default-layout.vue)
│   └── views/                   # Page components (home.vue, about.vue)
└── stores/
    └── user/                    # Pinia stores, one folder per domain
```

> **Note:** Router and i18n live under `src/assets/` (unconventional). Keep them there for consistency.

## Coding Conventions

- **Always use `<script lang="ts" setup>`** — no Options API, no `defineComponent()`.
- **kebab-case filenames** for all `.vue` files (`my-component.vue`).
- **Empty `<style>` blocks** — all styling via Tailwind utility classes; no scoped CSS.
- **Pinia Setup Store** pattern: `defineStore("id", () => { ... })` with `ref()` for state.
- **Reactive Pinia destructuring:** always use `storeToRefs()` — never destructure state directly.
- **i18n:** use `$t("key")` in templates; switch locale via `$i18n.locale = 'th'`.
- **No `@` path alias configured** — use relative imports (`../../stores/user`).

## Router Patterns

Routes are defined with `definePath()` (typed wrapper from `src/assets/router/helper.ts`):

```ts
definePath({
  path: "/",
  component: () => import("../components/views/home.vue"),
  meta: { layout: "default", middlewares: [onlyAuth] },
});
```

- Set `meta.layout` to match a key in `APP_LAYOUT_COMPONENTS` (currently only `"default"`).
- Route middlewares are `NavigationGuard` functions declared in `meta.middlewares[]`.
- Add new middleware under `src/assets/router/middleware/`.

## Adding Features

- **New page:** create `src/components/views/<name>.vue`, add route in `src/assets/router/index.ts`.
- **New layout:** create `src/components/layouts/<name>-layout.vue`, register it in the `APP_LAYOUT_COMPONENTS` map in `src/assets/router/index.ts`.
- **New store:** create `src/stores/<domain>/index.ts` using the Setup Store pattern; `useStore()` must be called inside `setup()` or a composable.
- **New locale key:** add to both `src/assets/i18n/locales/en.json` and `th.json`.

## Pitfalls

- **Dockerfile uses `npm`** — the container image installs with `npm`, not `pnpm`. Fix if CI/CD consistency matters.
- **`only-auth` middleware is a stub** — it logs but does not redirect or return `false`. Implement actual auth logic before using in production.
- **No `@` alias** — adding one requires changes to both `vite.config.ts` (`resolve.alias`) and `tsconfig.app.json` (`compilerOptions.paths`).
- **`erasableSyntaxOnly: true`** — `enum` and `namespace` are disallowed; use `const` objects or string union types instead.
