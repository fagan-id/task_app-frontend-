<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import api from "../../api"
import { useAuthStore } from "@/stores/auth"

const router = useRouter()
const auth = useAuthStore()

// state untuk setiap field
const category_id = ref("")
const title = ref("")
const description = ref("")
const phone_number = ref("")
const deadline = ref("")
const references = ref("")
const status = ref("pending")
const errors = ref({})

// list kategori dari backend
const categories = ref([])

// load kategori saat komponen di-mount
onMounted(async () => {
  try {
    const res = await api.get("/api/category", {
      headers: {
        ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
      },
    })

    categories.value = res.data.data || res.data
    console.log(categories.value)
  } catch (err) {
    console.error("Gagal mengambil kategori", err)
  }
})

// submit form
const storeOrder = async () => {
  errors.value = {}

  try {
    await api.post(
      "/api/order",
      {
        category_id: category_id.value,
        title: title.value,
        description: description.value,
        phone_number: phone_number.value,
        deadline: deadline.value,
        references: references.value,
        status: status.value,
      },
      {
        headers: {
          ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        },
      }
    )

    // reset form setelah sukses
    category_id.value = ""
    title.value = ""
    description.value = ""
    phone_number.value = ""
    deadline.value = ""
    references.value = ""
    status.value = "pending"

    router.push({ path: "/orders" }) // redirect
  } catch (err) {
    const resp = err.response
    if (resp?.status === 422) {
      errors.value = resp.data?.errors || {}
    } else {
      errors.value = { general: [resp?.data?.message || "Terjadi kesalahan."] }
    }
  }
}
</script>

<template>
  <div class="container mt-4">
    <div class="card p-4 shadow border-0">
      <h5 class="mb-3 fw-bold">Tambah Order</h5>

      <form @submit.prevent="storeOrder">
        <div v-if="errors.general" class="alert alert-danger mb-3">
          {{ errors.general[0] }}
        </div>

        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Kategori</label>
            <select v-model="category_id" class="form-select">
              <option value="" disabled>Pilih kategori</option>
              <option
                v-for="cat in categories"
                :key="cat.id"
                :value="cat.id"          
              >
                {{ cat.name }}           <!-- this is what user sees -->
              </option>
            </select>
            <div v-if="errors.category_id" class="text-danger small">
              {{ errors.category_id[0] }}
            </div>
          </div>

          <div class="col-md-6">
            <label class="form-label">Judul</label>
            <input v-model="title" class="form-control" placeholder="Judul" required />
            <div v-if="errors.title" class="text-danger small">
              {{ errors.title[0] }}
            </div>
          </div>

          <div class="col-12">
            <label class="form-label">Deskripsi</label>
            <textarea
              v-model="description"
              class="form-control"
              placeholder="Deskripsi"
            ></textarea>
            <div v-if="errors.description" class="text-danger small">
              {{ errors.description[0] }}
            </div>
          </div>

          <div class="col-md-4">
            <label class="form-label">Nomor HP</label>
            <input
              v-model="phone_number"
              class="form-control"
              placeholder="Nomor HP"
              required
            />
            <div v-if="errors.phone_number" class="text-danger small">
              {{ errors.phone_number[0] }}
            </div>
          </div>

          <div class="col-md-4">
            <label class="form-label">Deadline</label>
            <input
              v-model="deadline"
              type="datetime-local"
              class="form-control"
              required
            />
            <div v-if="errors.deadline" class="text-danger small">
              {{ errors.deadline[0] }}
            </div>
          </div>

          <div class="col-md-4">
            <label class="form-label">Referensi (opsional)</label>
            <input
              v-model="references"
              class="form-control"
              placeholder="Link / catatan"
            />
            <div v-if="errors.references" class="text-danger small">
              {{ errors.references[0] }}
            </div>
          </div>

          <div class="col-md-3 mt-2">
            <label class="form-label">Status</label>
            <select v-model="status" class="form-select">
              <option value="pending">pending</option>
              <option value="in_progress">in_progress</option>
              <option value="done">done</option>
            </select>
            <div v-if="errors.status" class="text-danger small">
              {{ errors.status[0] }}
            </div>
          </div>
        </div>

        <div class="d-flex justify-content-end mt-3">
          <button type="submit" class="btn btn-primary">Tambah</button>
        </div>
      </form>
    </div>
  </div>
</template>
