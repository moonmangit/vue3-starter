<template>
  <div>
    home page
    <button @click="userStore.increment">+</button>
    <span>{{ userStoreValue }}</span>
    <button @click="userStore.decrement">-</button>
    
    <AppIcon
      icon="mdi:home"
      class="text-red-500"
    />
    <button @click.prevent="$i18n.locale = 'th'">TH</button>
    <button @click.prevent="$i18n.locale = 'en'">EN</button>

    {{ $t("welcome") }}
  </div>
</template>

<script lang="ts" setup>
import { storeToRefs } from "pinia";
import { useUserStore } from "../../stores/user";

const userStore = useUserStore();
const { value: userStoreValue } = storeToRefs(userStore);

</script>

<style></style>
