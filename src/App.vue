<template>
  <div>
    <component :is="layout">
      <router-view />
    </component>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { APP_LAYOUT_COMPONENTS } from "./assets/router";

const route = useRoute();

const layout = computed(() => {
  const _component =
    APP_LAYOUT_COMPONENTS[
      route.meta.layout as keyof typeof APP_LAYOUT_COMPONENTS
    ];
  return _component ? _component : APP_LAYOUT_COMPONENTS["default"];
});
</script>

<style></style>
