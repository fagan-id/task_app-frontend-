<script setup>
import { reactive, ref, computed } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useAuthStore } from "@/stores/auth"

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const form = reactive({ email: "", password: "" })
const showPass = ref(false)
const localErrors = ref({}) // untuk jaga-jaga kalau login lempar 422

const canSubmit = computed(() => form.email && form.password && !auth.loading)

async function submit() {
  localErrors.value = {}
  try {
    await auth.login(form) // asumsi sudah ada di store
    const redirect = route.query.redirect || { name: "home" }
    router.replace(redirect)
  } catch (err) {
    // Jika store tidak mengisi auth.error dengan 422 detail:
    const resp = err?.response
    if (resp?.status === 422) {
      localErrors.value = resp.data?.errors || {}
    }
  }
}
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-4">
        <div class="card shadow-sm border-0 rounded-4">
          <div class="card-body p-4">
            <div class="d-flex align-items-center mb-3">
              <div class="brand-pill me-2">UTS</div>
              <h5 class="mb-0 fw-semibold">Masuk ke Akun</h5>
            </div>

            <form @submit.prevent="submit" novalidate>
              <div class="mb-3">
                <label class="form-label">Email</label>
                <input
                  v-model="form.email"
                  type="email"
                  class="form-control"
                  placeholder="you@example.com"
                  required
                />
                <div v-if="localErrors.email" class="text-danger small mt-1">
                  {{ localErrors.email[0] }}
                </div>
              </div>

              <div class="mb-2">
                <label class="form-label">Password</label>
                <div class="input-group">
                  <input
                    :type="showPass ? 'text' : 'password'"
                    v-model="form.password"
                    class="form-control"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    class="btn btn-outline-secondary"
                    @click="showPass = !showPass"
                    :aria-pressed="showPass"
                  >
                    {{ showPass ? 'Hide' : 'Show' }}
                  </button>
                </div>
                <div v-if="localErrors.password" class="text-danger small mt-1">
                  {{ localErrors.password[0] }}
                </div>
              </div>

              <div v-if="auth.error" class="alert alert-danger py-2 mt-3">
                {{ auth.error }}
              </div>

              <button class="btn btn-primary w-100 mt-3" :disabled="!canSubmit">
                <span v-if="auth.loading" class="spinner-border spinner-border-sm me-2" />
                {{ auth.loading ? "Signing in…" : "Sign in" }}
              </button>
            </form>

            <div class="text-center mt-3">
              <small class="text-secondary">Belum punya akun?</small>
              <router-link :to="{ name: 'register' }" class="ms-1">Daftar</router-link>
            </div>
          </div>
        </div>
        <p class="text-center text-secondary small mt-3 mb-0">© {{ new Date().getFullYear() }} UTS App</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.brand-pill{
  width: 34px;height: 34px;border-radius: 10px;
  background: linear-gradient(135deg,#6a11cb,#2575fc);
  color:#fff;display:inline-flex;align-items:center;justify-content:center;
  font-weight:700;font-size:.9rem;
}
</style>
