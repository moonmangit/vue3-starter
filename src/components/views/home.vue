<template>
  <div class="">
    home page
    <button @click="userStore.increment">
      +
    </button>
    <span>{{ userStoreValue }}</span>
    <button @click="userStore.decrement">
      -
    </button>
  </div>
</template>

<script lang="ts" setup>
import { storeToRefs } from "pinia";
import { useUserStore } from "../../stores/user";

const userStore = useUserStore();
const { value: userStoreValue } = storeToRefs(userStore);
</script>

<style></style>
