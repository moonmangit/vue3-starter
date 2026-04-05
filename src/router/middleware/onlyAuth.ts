import type { NavigationGuard } from "vue-router";
import { useUserStore } from "@/stores/user";

const onlyAuth: NavigationGuard = (_to, _from, next) => {
  const userStore = useUserStore();
  if (!userStore.isAuthenticated) return next("/login");
  next();
};

export default onlyAuth;
