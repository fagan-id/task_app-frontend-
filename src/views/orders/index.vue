<script setup>
import { ref, onMounted } from "vue"
import { useAuthStore } from "@/stores/auth"
import api from "../../api"

const auth = useAuthStore()
const orders = ref([])
const loading = ref(true)
const error = ref(null)

// ambil data
const fetchDataOrders = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await api.get("/api/order", {
      headers: {
        ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
      },
    })
    orders.value = res.data.data
  } catch (err) {
    error.value = err.response?.data?.message || "Gagal memuat data"
  } finally {
    loading.value = false
  }
}

// hapus order
const deleteOrder = async (id) => {
  const confirmDelete = confirm("Yakin ingin menghapus order ini?")
  if (!confirmDelete) return

  try {
    await api.delete(`/api/order/${id}`, {
      headers: {
        ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
      },
    })
    await fetchDataOrders()   // <- ini yang bikin “refresh”
  } catch (err) {
    alert(err.response?.data?.message || "Gagal menghapus data.")
  }
}

onMounted(fetchDataOrders)
</script>

<template>
  <div class="container mt-5 mb-5">
    <div class="row">
      <div class="col-md-12">
        <router-link
          :to="{ name: 'orders.create' }"
          class="btn btn-md btn-success rounded shadow border-0 mb-3"
        >
          ADD NEW ORDER
        </router-link>

        <div class="card border-0 rounded shadow">
          <div class="card-body">
            <div v-if="loading" class="alert alert-info mb-3">Loading…</div>
            <div v-else-if="error" class="alert alert-danger mb-3">{{ error }}</div>

            <table class="table table-bordered" v-if="!loading">
              <thead class="bg-dark text-white">
                <tr>
                  <th scope="col">No.</th>
                  <th scope="col">Title</th>
                  <th scope="col">Description</th>
                  <th scope="col">Client</th>
                  <th scope="col">Status</th>
                  <th scope="col">Deadline</th>
                  <th scope="col" style="width:15%">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="orders.length === 0">
                  <td colspan="7" class="text-center">
                    <div class="alert alert-warning mb-0">Data Belum Tersedia!</div>
                  </td>
                </tr>

                <tr v-else v-for="order in orders" :key="order.id">
                  <td>{{ order.id }}</td>
                  <td>{{ order.title }}</td>
                  <td>{{ order.description }}</td>
                  <td>{{ order.user?.name }}</td>
                  <td>
                    <span
                      class="badge"
                      :class="{
                        'text-bg-secondary': order.status === 'pending',
                        'text-bg-primary': order.status === 'in_progress',
                        'text-bg-success': order.status === 'done'
                      }"
                    >
                      {{ order.status }}
                    </span>
                  </td>
                  <td>{{ new Date(order.deadline).toLocaleString() }}</td>
                  <td class="text-center">
                    <router-link
                      :to="{ name: 'orders.edit', params: { id: order.id } }"
                      class="btn btn-sm btn-primary rounded-sm shadow border-0 me-2"
                    >
                      EDIT
                    </router-link>
                    <button
                      class="btn btn-sm btn-danger rounded-sm shadow border-0"
                      @click="deleteOrder(order.id)"
                    >
                      DELETE
                    </button>
                    <router-link
                      :to="{ name: 'comments.index', query: { orderId: order.id } }"
                      class="btn btn-sm btn-outline-secondary ms-2"
                    >
                      COMMENTS
                    </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
