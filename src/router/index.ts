import onlyAuth from "./middleware/onlyAuth";
import DefaultLayout from "../components/layouts/DefaultLayout.vue";
import { definePath } from "./helper";
import { createRouter, createWebHistory, type NavigationGuard  } from "vue-router";

// Define your routes
const router = createRouter({
  history: createWebHistory(),
  routes: [
    definePath(
      {
        path: "/",
        component: () => import("../components/views/Home.vue"),
        meta: {
          middlewares: [onlyAuth]
        }
      },
    ),
    definePath(
      {
        path: "/about",
        component: () => import("../components/views/About.vue"),
      },
    ),
  ],
});

// Global beforeEach guard to execute middlewares
router.beforeEach(async (...args) => {
  const middlewares = args[0].meta?.middlewares as
    | NavigationGuard[]
    | undefined;
  if (middlewares) {
    for (const middleware of middlewares) {
      await middleware(...args);
    }
  } else {
    args[2](); // If no middlewares, just call next()
  }
});

export const APP_LAYOUT_COMPONENTS = {
  default: DefaultLayout,
};

export default router;
