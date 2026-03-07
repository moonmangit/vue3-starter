import { createRouter, createWebHistory } from "vue-router";
import DefaultLayout from "../../components/layouts/default-layout.vue";

export const APP_LAYOUT_COMPONENTS = {
  default: DefaultLayout,
};

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: () => import("../../components/views/home.vue"),
    },
    {
      path: "/about",
      component: () => import("../../components/views/about.vue"),
    },
  ],
});

export default router;
