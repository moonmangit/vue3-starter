<template>
  <div class="w-full max-w-sm p-8 bg-white rounded shadow">
    <h1 class="text-xl font-semibold mb-6">Sign in</h1>

    <form @submit.prevent="handleSubmit">
      <div class="mb-4">
        <label
          for="login-email"
          class="block text-sm mb-1"
        >Email</label>
        <input
          id="login-email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          class="w-full border px-3 py-2 rounded text-sm"
        />
      </div>

      <div class="mb-6">
        <label
          for="login-password"
          class="block text-sm mb-1"
        >Password</label>
        <input
          id="login-password"
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
          class="w-full border px-3 py-2 rounded text-sm"
        />
      </div>

      <p
        v-if="error"
        role="alert"
        class="text-red-500 text-sm mb-4"
      >{{ error }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
      >
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/user";
import service from "@/services";

const router = useRouter();
const userStore = useUserStore();

const email = ref("");
const password = ref("");
const loading = ref(false);
const error = ref("");

async function handleSubmit() {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await service.modules.auth.login(email.value, password.value);
    userStore.setToken(data.accessToken);
    await router.push("/");
  } catch {
    error.value = "Invalid email or password.";
  } finally {
    loading.value = false;
  }
}
</script>

<style></style>
