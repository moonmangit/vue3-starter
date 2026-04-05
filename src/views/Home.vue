<template>
  <div>
    home page

    <AppIcon
      icon="mdi:home"
      class="text-red-500"
    />

    <div>
      <button @click="setLocale('th')">TH</button>
      <button @click="setLocale('en')">EN</button>
    </div>

    {{ $t("welcome") }}
  </div>
</template>

<script lang="ts" setup>
import { useLocale } from "@/composables/useLocale";

const { setLocale } = useLocale();
</script>

<style></style>
