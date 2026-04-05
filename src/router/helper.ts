import type { NavigationGuard, RouteMeta, RouteRecordRaw } from "vue-router";

type PathConfig = RouteRecordRaw & {
  meta?: RouteMeta & {
    middlewares?: NavigationGuard[];
  };
};

/**
 * Typed wrapper around RouteRecordRaw that adds support for custom meta fields.
 * Provides no runtime behavior — purely for type safety and IDE autocomplete.
 */
export function definePath(pathConfig: PathConfig) {
  return pathConfig;
}
