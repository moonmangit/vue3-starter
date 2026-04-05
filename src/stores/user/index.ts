import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useUserStore = defineStore("user", () => {
  const token = ref<string | null>(null);
  const profile = ref<{ name: string; email: string } | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  function setToken(value: string | null) {
    token.value = value;
  }

  function setProfile(data: { name: string; email: string } | null) {
    profile.value = data;
  }

  function logout() {
    token.value = null;
    profile.value = null;
  }

  return { token, profile, isAuthenticated, setToken, setProfile, logout };
});
