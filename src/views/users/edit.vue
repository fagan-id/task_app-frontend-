<script setup>
    import { onMounted, reactive, ref } from "vue"
    import api from "@/api"
    import { useAuthStore } from "@/stores/auth"
    
    const auth = useAuthStore()
    
    const form = reactive({
      name: "",
      email: "",
      password: "",
      password_confirmation: "",
    })
    const errors = ref({})
    const loading = ref(true)
    const saving = ref(false)
    const successMessage = ref("")
    
    const loadUser = async () => {
      loading.value = true
      errors.value = {}
      try {
        if (!auth.user) {
          await auth.fetchUser()
        }
        form.name = auth.user?.name || ""
        form.email = auth.user?.email || ""
      } catch (err) {
        errors.value = { general: [err.response?.data?.message || 'Gagal memuat user.'] }
      } finally {
        loading.value = false
      }
    }
    
    const updateProfile = async () => {
      errors.value = {}
      saving.value = true
      successMessage.value = ""
    
      const payload = {
        name: form.name,
        email: form.email,
      }
    
      if (form.password) {
        payload.password = form.password
        payload.password_confirmation = form.password_confirmation
      }
    
      try {
        const res = await api.put('/api/user', payload, {
          headers: {
            ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          }
        })
        const updated = res.data?.data || res.data
        if (updated) {
          auth.setUser(updated)
        }
        successMessage.value = 'Profil berhasil diperbarui.'
      } catch (err) {
        const resp = err.response
        if (resp?.status === 422) {
          errors.value = resp.data?.errors || {}
        } else {
          errors.value = { general: [resp?.data?.message || 'Terjadi kesalahan.'] }
        }
      } finally {
        saving.value = false
      }
    }
    
    onMounted(loadUser)
    </script>
    
    <template>
      <div class="container mt-4">
        <div class="card p-4 shadow border-0">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 class="mb-0 fw-bold">Edit Profil</h5>
              <small class="text-muted">Perbarui data akunmu.</small>
            </div>
            <router-link :to="{ name: 'home' }" class="btn btn-outline-secondary btn-sm">Kembali</router-link>
          </div>
    
          <div v-if="loading" class="alert alert-info">Memuat data…</div>
          <div v-else>
            <form @submit.prevent="updateProfile" class="row g-3">
              <div v-if="errors.general" class="col-12">
                <div class="alert alert-danger">{{ errors.general[0] }}</div>
              </div>
    
              <div v-if="successMessage" class="col-12">
                <div class="alert alert-success">{{ successMessage }}</div>
              </div>
    
              <div class="col-md-6">
                <label class="form-label">Nama</label>
                <input v-model="form.name" class="form-control" placeholder="Nama lengkap" required />
                <div v-if="errors.name" class="text-danger small">{{ errors.name[0] }}</div>
              </div>
    
              <div class="col-md-6">
                <label class="form-label">Email</label>
                <input v-model="form.email" type="email" class="form-control" placeholder="Email" required />
                <div v-if="errors.email" class="text-danger small">{{ errors.email[0] }}</div>
              </div>
    
              <div class="col-md-6">
                <label class="form-label">Password Baru (opsional)</label>
                <input v-model="form.password" type="password" class="form-control" placeholder="Biarkan kosong jika tidak diganti" />
                <div v-if="errors.password" class="text-danger small">{{ errors.password[0] }}</div>
              </div>
    
              <div class="col-md-6">
                <label class="form-label">Konfirmasi Password</label>
                <input
                  v-model="form.password_confirmation"
                  type="password"
                  class="form-control"
                  placeholder="Ulangi password"
                  :required="!!form.password"
                />
              </div>
    
              <div class="col-12 d-flex justify-content-end">
                <button class="btn btn-primary" type="submit" :disabled="saving">
                  {{ saving ? 'Menyimpan…' : 'Simpan' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </template>