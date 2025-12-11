<script setup>
    import { ref, onMounted, computed, watch } from "vue"
    import { useRoute, useRouter } from "vue-router"
    import { useAuthStore } from "@/stores/auth"
    import api from "@/api"
    
    const auth = useAuthStore()
    const comments = ref([])
    const loading = ref(true)
    const error = ref(null)
    const orders = ref([])
    const ordersLoading = ref(false)
    const route = useRoute()
    const router = useRouter()
    const selectedOrderId = ref(route.query.orderId || "")
    
    const filteredComments = computed(() => {
      if (!selectedOrderId.value) return comments.value
      return comments.value.filter((comment) => `${comment.order_id}` === `${selectedOrderId.value}`)
    })
    
    const fetchComments = async () => {
      loading.value = true
      error.value = null
      try {
        const res = await api.get('/api/comment', {
          headers: {
            ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          }
        })
        comments.value = res.data?.data || []
      } catch (err) {
        error.value = err.response?.data?.message || 'Gagal memuat komentar.'
      } finally {
        loading.value = false
      }
    }
    
    const fetchOrders = async () => {
      ordersLoading.value = true
      try {
        const res = await api.get('/api/order', {
          headers: {
            ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          }
        })
        orders.value = res.data?.data || []
      } catch (err) {
        console.error(err)
      } finally {
        ordersLoading.value = false
      }
    }
    
    const deleteComment = async (id) => {
      const confirmed = confirm('Hapus komentar ini?')
      if (!confirmed) return
    
      try {
        await api.delete(`/api/comment/${id}`, {
          headers: {
            ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          }
        })
        await fetchComments()
      } catch (err) {
        alert(err.response?.data?.message || 'Gagal menghapus komentar.')
      }
    }
    
    watch(selectedOrderId, (orderId) => {
      const query = { ...route.query }
      if (!orderId) delete query.orderId
      else query.orderId = orderId
      router.replace({ query })
    })
    
    onMounted(async () => {
      await Promise.all([fetchOrders(), fetchComments()])
    })
    </script>
    
    <template>
      <div class="container mt-5 mb-5">
        <div class="row">
          <div class="col-12">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h4 class="mb-0">Comments</h4>
              <router-link
                :to="{ name: 'comments.create' }"
                class="btn btn-success btn-sm shadow border-0"
              >
                + Add Comment
              </router-link>
            </div>
    
            <div class="card border-0 rounded shadow-sm">
              <div class="card-body">
                <div class="row mb-3 g-2 align-items-end">
                  <div class="col-md-6">
                    <label class="form-label mb-1">Filter berdasarkan Order</label>
                    <select v-model="selectedOrderId" class="form-select" :disabled="ordersLoading">
                      <option value="">Semua order</option>
                      <option v-for="order in orders" :key="order.id" :value="order.id">
                        {{ order.title }} ({{ order.user?.name || 'tanpa user' }})
                      </option>
                    </select>
                  </div>
                </div>
                <div v-if="loading" class="alert alert-info mb-0">Loading…</div>
                <div v-else-if="error" class="alert alert-danger mb-0">{{ error }}</div>
    
                <div v-else>
                  <table class="table table-bordered mb-0">
                    <thead class="bg-dark text-white">
                      <tr>
                        <th style="width: 70px">ID</th>
                        <th>Order</th>
                        <th style="width: 90px">Rating</th>
                        <th>Content</th>
                        <th style="width: 140px">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-if="filteredComments.length === 0">
                        <td colspan="5" class="text-center">
                          <div class="alert alert-warning mb-0">Belum ada komentar.</div>
                        </td>
                      </tr>
                      <tr v-else v-for="comment in filteredComments" :key="comment.id">
                        <td>{{ comment.id }}</td>
                        <td>
                          <div class="fw-semibold">{{
                            orders.find((order) => order.id === comment.order_id)?.title
                              || comment.order?.title
                              || `Order #${comment.order_id}`
                          }}</div>
                          <small class="text-muted">{{
                            orders.find((order) => order.id === comment.order_id)?.user?.name
                              || comment.order?.user?.name
                              || 'Unknown user'
                          }}</small>
                        </td>
                        <td>
                          <span class="badge text-bg-warning text-dark">{{ comment.rating ?? '-' }}/5</span>
                        </td>
                        <td>{{ comment.comment || comment.content }}</td>
                        <td class="text-center">
                          <router-link
                            :to="{ name: 'comments.edit', params: { id: comment.id } }"
                            class="btn btn-sm btn-primary me-2"
                          >
                            Edit
                          </router-link>
                          <button
                            class="btn btn-sm btn-danger"
                            @click="deleteComment(comment.id)"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>