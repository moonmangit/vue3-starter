import onlyAuth from "./middleware/only-auth";
import DefaultLayout from "../../components/layouts/default-layout.vue";
import { definePath } from "./helper";
import { createRouter, createWebHistory, type NavigationGuard  } from "vue-router";

// Define your routes
const router = createRouter({
  history: createWebHistory(),
  routes: [
    definePath(
      {
        path: "/",
        component: () => import("../../components/views/home.vue"),
        meta: {
          middlewares: [onlyAuth]
        }
      },
    ),
    definePath(
      {
        path: "/about",
        component: () => import("../../components/views/about.vue"),
      },
    ),
  ],
});

// Global beforeEach guard to execute middlewares
router.beforeEach((...args) => {
  const [to] = args;

  const middlewares = to.matched.flatMap((record) => record.meta.middlewares || []) as NavigationGuard[]; 
  for (const middleware of middlewares) {
    middleware(...args);
  } 
})

export const APP_LAYOUT_COMPONENTS = {
  default: DefaultLayout,
};

export default router;
