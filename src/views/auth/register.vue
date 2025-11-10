<script setup>
import { reactive, ref, computed } from "vue"
import { useRouter } from "vue-router"
import api from "@/api"
import { useAuthStore } from "@/stores/auth"

const router = useRouter()
const auth = useAuthStore()

const form = reactive({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
})
const showPass = ref(false)
const showPass2 = ref(false)
const loading = ref(false)
const errors = ref({})         // 422 per-field
const general = ref(null)      // error umum

const canSubmit = computed(() =>
  form.name && form.email && form.password && form.password_confirmation && !loading.value
)

async function submit() {
  errors.value = {}
  general.value = null
  loading.value = true
  try {
    // Jika backend Laravel: POST /register
    await api.post("/api/register", {
      name: form.name,
      email: form.email,
      password: form.password,
      password_confirmation: form.password_confirmation,
    })
    // Redirect ke login setelah sukses
    router.replace({ name: "login" })
  } catch (err) {
    const resp = err?.response
    if (resp?.status === 422) {
      errors.value = resp.data?.errors || {}
    } else {
      general.value = resp?.data?.message || "Pendaftaran gagal."
    }
  } finally {
    loading.value = false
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
              <h5 class="mb-0 fw-semibold">Buat Akun Baru</h5>
            </div>

            <form @submit.prevent="submit" novalidate>
              <div class="mb-3">
                <label class="form-label">Nama</label>
                <input v-model="form.name" type="text" class="form-control" placeholder="Nama lengkap" required />
                <div v-if="errors.name" class="text-danger small mt-1">{{ errors.name[0] }}</div>
              </div>

              <div class="mb-3">
                <label class="form-label">Email</label>
                <input v-model="form.email" type="email" class="form-control" placeholder="you@example.com" required />
                <div v-if="errors.email" class="text-danger small mt-1">{{ errors.email[0] }}</div>
              </div>

              <div class="mb-3">
                <label class="form-label">Password</label>
                <div class="input-group">
                  <input
                    :type="showPass ? 'text' : 'password'"
                    v-model="form.password"
                    class="form-control"
                    placeholder="Min. 8 karakter"
                    required
                  />
                  <button type="button" class="btn btn-outline-secondary" @click="showPass = !showPass">
                    {{ showPass ? 'Hide' : 'Show' }}
                  </button>
                </div>
                <div v-if="errors.password" class="text-danger small mt-1">{{ errors.password[0] }}</div>
              </div>

              <div class="mb-2">
                <label class="form-label">Konfirmasi Password</label>
                <div class="input-group">
                  <input
                    :type="showPass2 ? 'text' : 'password'"
                    v-model="form.password_confirmation"
                    class="form-control"
                    placeholder="Ulangi password"
                    required
                  />
                  <button type="button" class="btn btn-outline-secondary" @click="showPass2 = !showPass2">
                    {{ showPass2 ? 'Hide' : 'Show' }}
                  </button>
                </div>
                <div v-if="errors.password_confirmation" class="text-danger small mt-1">
                  {{ errors.password_confirmation[0] }}
                </div>
              </div>

              <div v-if="general" class="alert alert-danger py-2 mt-3">{{ general }}</div>

              <button class="btn btn-primary w-100 mt-3" :disabled="!canSubmit">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2" />
                {{ loading ? "Processing…" : "Create account" }}
              </button>
            </form>

            <div class="text-center mt-3">
              <small class="text-secondary">Sudah punya akun?</small>
              <router-link :to="{ name: 'login' }" class="ms-1">Masuk</router-link>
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
