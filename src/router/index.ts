import onlyAuth from "./middleware/onlyAuth";
import { definePath } from "./helper";
import {
  createRouter,
  createWebHistory,
  type NavigationGuard,
  type NavigationGuardNext,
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
const PROCEED = Symbol("proceed");

router.beforeEach(async (to, from, next) => {
  const middlewares = (to.meta?.middlewares ?? []) as NavigationGuard[];
  if (!middlewares.length) return next();

  const runMiddleware = async (index: number): Promise<void> => {
    if (index >= middlewares.length) return next();

    let redirectArg: unknown = PROCEED;

    const wrapNext: NavigationGuardNext = Object.assign(
      (...args: unknown[]) => {
        redirectArg = args.length === 0 ? PROCEED : args[0];
      },
      { _vueRouterGuardNext: true },
    ) as unknown as NavigationGuardNext;

    await middlewares[index]!(to, from, wrapNext);

    if (redirectArg === PROCEED) {
      await runMiddleware(index + 1);
    } else {
      (next as (arg: unknown) => void)(redirectArg);
    }
  };

  await runMiddleware(0);
});

export default router;
