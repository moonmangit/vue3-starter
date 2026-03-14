import type { NavigationGuard, RouteMeta, RouteRecordRaw} from "vue-router";

type PathConfig = RouteRecordRaw & {
  meta?: RouteMeta & {
    middlewares?: NavigationGuard[];
  }
}
export function definePath(pathConfig: PathConfig) {
  return pathConfig;
}