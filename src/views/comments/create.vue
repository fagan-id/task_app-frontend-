<script setup>
    import { onMounted, ref } from "vue"
    import { useRouter } from "vue-router"
    import api from "@/api"
    import { useAuthStore } from "@/stores/auth"
    
    const router = useRouter()
    const auth = useAuthStore()
    
    const orders = ref([])
    const orderId = ref("")
    const commentText = ref("")
    const rating = ref("")
    const errors = ref({})
    const loadingOrders = ref(false)
    
    const fetchOrders = async () => {
      loadingOrders.value = true
      try {
        const res = await api.get('/api/order', {
          headers: {
            ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          }
        })
        orders.value = res.data?.data || []
      } catch (err) {
        errors.value = { general: ['Gagal memuat daftar order.'] }
      } finally {
        loadingOrders.value = false
      }
    }
    
    const storeComment = async () => {
      errors.value = {}
    
      try {
        await api.post('/api/comment', {
          order_id: orderId.value,
          comment: commentText.value,
          rating: rating.value,
        }, {
          headers: {
            ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          }
        })
    
        orderId.value = ""
        commentText.value = ""
        rating.value = ""
        router.push({ name: 'comments.index' })
      } catch (err) {
        const resp = err.response
        if (resp?.status === 422) {
          errors.value = resp.data?.errors || {}
        } else {
          errors.value = { general: [resp?.data?.message || 'Terjadi kesalahan.'] }
        }
      }
    }
    
    onMounted(fetchOrders)
    </script>
    
    <template>
      <div class="container mt-4">
        <div class="card p-4 shadow border-0">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="mb-0 fw-bold">Tambah Komentar</h5>
            <router-link :to="{ name: 'comments.index' }" class="btn btn-outline-secondary btn-sm">Kembali</router-link>
          </div>
    
          <form @submit.prevent="storeComment">
            <div v-if="errors.general" class="alert alert-danger mb-3">
              {{ errors.general[0] }}
            </div>
    
            <div class="mb-3">
              <label class="form-label">Order</label>
              <select v-model="orderId" class="form-select" :disabled="loadingOrders">
                <option value="" disabled>Pilih order</option>
                <option v-for="order in orders" :key="order.id" :value="order.id">
                  {{ order.title }} ({{ order.user?.name || 'tanpa user' }})
                </option>
              </select>
              <div v-if="errors.order_id" class="text-danger small">{{ errors.order_id[0] }}</div>
            </div>
    
            <div class="mb-3">
              <label class="form-label">Isi Komentar</label>
              <textarea
                v-model="commentText"
                class="form-control"
                rows="4"
                placeholder="Tulis komentar"
                required
              ></textarea>
              <div v-if="errors.comment" class="text-danger small">{{ errors.comment[0] }}</div>
            </div>
    
            <div class="mb-3">
              <label class="form-label">Rating</label>
              <select v-model="rating" class="form-select" required>
                <option value="" disabled>Pilih rating</option>
                <option v-for="value in [1,2,3,4,5]" :key="value" :value="value">{{ value }}</option>
              </select>
              <div v-if="errors.rating" class="text-danger small">{{ errors.rating[0] }}</div>
            </div>
    
            <div class="d-flex justify-content-end">
              <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
          </form>
        </div>
      </div>
    </template>