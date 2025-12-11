<script setup>
import { ref, reactive, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"
import api from "../../api"
import { useAuthStore } from "@/stores/auth"

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

// hold categories
const categories = ref([])

const id = route.params.id
const loading = ref(true)
const saving = ref(false)
const errors = ref({})

// form state
const form = reactive({
  category_id: "",
  title: "",
  description: "",
  phone_number: "",
  deadline: "",     // bound to <input type="datetime-local">
  references: "",
  status: "pending",
})

// --- helpers ---
function toDatetimeLocalInput(isoUtc) {
  // terima "2025-10-15T15:30:34.000000Z" -> kembalikan "YYYY-MM-DDTHH:mm" (waktu lokal)
  if (!isoUtc) return ""
  const d = new Date(isoUtc)
  if (isNaN(d)) return ""
  const pad = (n) => String(n).padStart(2, "0")
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
}

// opsional: jika backend ingin UTC kembali, konversi dari local input -> ISO UTC
function fromDatetimeLocalToUtcIso(localStr) {
  // "YYYY-MM-DDTHH:mm" (tanpa zona) -> Date lokal -> ISO (UTC)
  if (!localStr) return null
  const d = new Date(localStr)
  if (isNaN(d)) return null
  return d.toISOString()
}

// load categories table
async function loadCategories() {
  try {
    const res = await api.get("/api/category", {
      headers: {
        ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {})
      }
    })
    categories.value = res.data.data || res.data
  } catch (err) {
    console.error("Gagal memuat kategori", err)
  }
}

// --- api ---
async function loadOrder() {
  loading.value = true
  errors.value = {}
  try {
    const { data: resp } = await api.get(`/api/order/${id}`, {
      headers: { ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}) },
    })

    const o = resp?.data // <-- penting: ambil dari resp.data.data
    if (!o) throw new Error("Order tidak ditemukan")

    form.category_id = o.category_id ?? ""
    form.title = o.title ?? ""
    form.description = o.description ?? ""
    form.phone_number = o.phone_number ?? ""
    form.deadline = toDatetimeLocalInput(o.deadline) // dari UTC ISO ke datetime-local
    form.references = o.references ?? ""
    form.status = o.status ?? "pending"

    // jika ingin akses relasi untuk tampilan (user/admin/category), ada di o.user / o.admin / o.category
  } catch (err) {
    const msg = err?.response?.data?.message || err?.message || "Gagal memuat data."
    errors.value = { general: [msg] }
  } finally {
    loading.value = false
  }
}

async function updateOrder() {
  saving.value = true
  errors.value = {}
  try {
    // Kirim payload flat. Jika backend mengharapkan UTC, pakai fromDatetimeLocalToUtcIso(form.deadline)
    await api.put(
      `/api/order/${id}`,
      {
        category_id: form.category_id,
        title: form.title,
        description: form.description,
        phone_number: form.phone_number,
        deadline: form.deadline, // atau fromDatetimeLocalToUtcIso(form.deadline)
        references: form.references,
        status: form.status,
      },
      {
        headers: {
          "Content-Type": "application/json",
          ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        },
      }
    )
    router.push({ path: "/orders" })
  } catch (err) {
    const resp = err?.response
    if (resp?.status === 422) {
      errors.value = resp.data?.errors || {}
    } else {
      errors.value = { general: [resp?.data?.message || "Gagal menyimpan."] }
    }
  } finally {
    saving.value = false
  }
}
// on mounted = on loaded jalanin semua ini
onMounted(async () => {
  await Promise.all([loadCategories(), loadOrder()])
})
</script>

<template>
  <div class="container mt-5 mb-5">
    <div class="row">
      <div class="col-md-12">
        <div class="card border-0 rounded shadow">
          <div class="card-body">
            <h5 class="fw-bold mb-3">HALAMAN ORDERS EDIT</h5>

            <div v-if="errors.general" class="alert alert-danger">
              {{ errors.general[0] }}
            </div>

            <div v-if="loading">Memuat data...</div>

            <form v-else @submit.prevent="updateOrder">
              <div class="row g-3">
                <div class="col-md-3">
                  <label class="form-label">Category</label>
                  <select v-model="form.category_id" class="form-select">
                    <option disabled value="">Select Category</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                      {{ cat.name }}
                    </option>
                  </select>
                  <div v-if="errors.category_id" class="text-danger small">
                    {{ errors.category_id[0] }}
                  </div>
                </div>

                <div class="col-md-6">
                  <label class="form-label">Judul</label>
                  <input v-model="form.title" class="form-control" placeholder="Judul" required />
                  <div v-if="errors.title" class="text-danger small">
                    {{ errors.title[0] }}
                  </div>
                </div>

                <div class="col-12">
                  <label class="form-label">Deskripsi</label>
                  <textarea v-model="form.description" class="form-control" placeholder="Deskripsi"></textarea>
                  <div v-if="errors.description" class="text-danger small">
                    {{ errors.description[0] }}
                  </div>
                </div>

                <div class="col-md-4">
                  <label class="form-label">Nomor HP</label>
                  <input v-model="form.phone_number" class="form-control" placeholder="Nomor HP" required />
                  <div v-if="errors.phone_number" class="text-danger small">
                    {{ errors.phone_number[0] }}
                  </div>
                </div>

                <div class="col-md-4">
                  <label class="form-label">Deadline</label>
                  <input v-model="form.deadline" type="datetime-local" class="form-control" required />
                  <div v-if="errors.deadline" class="text-danger small">
                    {{ errors.deadline[0] }}
                  </div>
                </div>

                <div class="col-md-4">
                  <label class="form-label">Referensi (opsional)</label>
                  <input v-model="form.references" class="form-control" placeholder="Link / catatan" />
                  <div v-if="errors.references" class="text-danger small">
                    {{ errors.references[0] }}
                  </div>
                </div>

                <div class="col-md-3 mt-2">
                  <label class="form-label">Status</label>
                  <select v-model="form.status" class="form-select">
                    <option value="pending">pending</option>
                    <option value="in_progress">in_progress</option>
                    <option value="done">done</option>
                  </select>
                  <div v-if="errors.status" class="text-danger small">
                    {{ errors.status[0] }}
                  </div>
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2 mt-3">
                <router-link class="btn btn-outline-secondary" :to="{ path: '/orders' }">
                  Batal
                </router-link>
                <button type="submit" class="btn btn-primary" :disabled="saving">
                  {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>
    </div>
  </div>
</template>
