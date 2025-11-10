<template>
  <div style="max-width: 420px; margin: 32px auto">
    <div
      style="
        background: #fff;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 20px;
      "
    >
      <h1 style="font-size: 20px; margin-bottom: 12px">Login</h1>
      <form @submit.prevent="submit">
        <label class="field">
          <span>Email</span>
          <input v-model="form.email" type="email" required />
        </label>

        <label class="field">
          <span>Password</span>
          <input v-model="form.password" type="password" required />
        </label>

        <button :disabled="auth.loading" class="btn">
          {{ auth.loading ? "Signing in…" : "Sign in" }}
        </button>

        <p v-if="auth.error" style="margin-top: 10px; color: #b91c1c">
          {{ auth.error }}
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const form = reactive({ email: "", password: "" });

async function submit() {
  try {
    await auth.login(form);
    const redirect = route.query.redirect || "/";
    router.replace(redirect);
  } catch {
    // error surfaced in auth.error
  }
}
</script>

<style scoped>
.field {
  display: block;
  margin-bottom: 14px;
}
.field > span {
  display: block;
  font-size: 12px;
  margin: 0 0 6px 2px;
  color: #475569;
}
.field > input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  outline: none;
}
.btn {
  width: 100%;
  padding: 10px 14px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  background: #2563eb;
  color: #fff;
}
</style>
