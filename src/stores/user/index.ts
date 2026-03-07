import { defineStore } from "pinia";
import { ref } from "vue";

export const useUserStore = defineStore("user", () => {
  const value = ref(0);
  function increment() {
    value.value++;
  }
  function decrement() {
    value.value--;
  }

  return {
    value,
    increment,
    decrement,
  };
});
