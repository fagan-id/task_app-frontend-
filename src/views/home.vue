<script setup>
import { useRouter } from "vue-router"
import { useAuthStore } from "@/stores/auth"

const router = useRouter()
const auth = useAuthStore()

const goCreate = () => router.push({ name: "orders.create" })
const goOrders = () => router.push({ name: "orders.index" })
</script>

<template>
  <div class="home">
    <!-- HERO -->
    <section class="hero">
      <div class="container py-5">
        <div class="row align-items-center">
          <div class="col-lg-7">
            <h1 class="display-5 fw-bold text-white mb-3">
              Sistem Order Komunitas
            </h1>
            <p class="lead text-white-50 mb-4">
              Kelola permintaan, pantau progres, dan selesaikan pekerjaan dengan rapi.
              Dirancang ringan, cepat, dan enak dilihat.
            </p>
          </div>
          <div class="col-lg-5 mt-4 mt-lg-0">
            <!-- <div class="glass p-4">
              <div class="d-flex justify-content-between text-white">
                <div class="stat">
                  <div class="h3 mb-0">⏳</div>
                  <small class="text-white-50">Pending</small>
                  <div class="h4">–</div>
                </div>
                <div class="stat">
                  <div class="h3 mb-0">🛠️</div>
                  <small class="text-white-50">In Progress</small>
                  <div class="h4">–</div>
                </div>
                <div class="stat">
                  <div class="h3 mb-0">✅</div>
                  <small class="text-white-50">Done</small>
                  <div class="h4">–</div>
                </div>
              </div>
              <small class="d-block mt-3 text-white-50">
                *Hubungkan ke API untuk menampilkan angka real-time.
              </small>
            </div> -->
          </div>
        </div>
      </div>
      <div class="hero-wave"></div>
    </section>

    <!-- FITUR -->
    <section class="container py-5">
      <div class="row g-4">
        <div class="col-md-4">
          <div class="card shadow-sm h-100 border-0 hover-card">
            <div class="card-body">
              <div class="fs-2 mb-2">🧭</div>
              <h5 class="card-title">Navigasi Simpel</h5>
              <p class="text-secondary mb-0">
                Rute jelas, aksi cepat: buat, edit, pantau, selesai.
              </p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card shadow-sm h-100 border-0 hover-card">
            <div class="card-body">
              <div class="fs-2 mb-2">🔐</div>
              <h5 class="card-title">Aman & Terukur</h5>
              <p class="text-secondary mb-0">
                Integrasi auth store & bearer token, siap produksi.
              </p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card shadow-sm h-100 border-0 hover-card">
            <div class="card-body">
              <div class="fs-2 mb-2">⚡</div>
              <h5 class="card-title">Performa Kencang</h5>
              <p class="text-secondary mb-0">
                UI ringan, responsif, tanpa lib tambahan yang berat.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div
        class="mt-5 p-4 p-md-5 rounded-4 shadow-sm bg-gradient-cta text-white d-flex flex-column flex-md-row align-items-md-center justify-content-between"
      >
        <div class="mb-3 mb-md-0">
          <h4 class="mb-1">Siap mulai?</h4>
          <p class="mb-0 text-white-50">
            Buat order pertamamu atau cek progres pekerjaan sekarang.
          </p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-light" @click="goCreate">Buat Order</button>
          <button class="btn btn-outline-light" @click="goOrders">Lihat Orders</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  background: linear-gradient(135deg, #4b6cb7, #182848);
  overflow: hidden;
}
.hero-wave {
  position: absolute;
  inset: auto 0 -1px 0;
  height: 80px;
  background: radial-gradient(100% 100% at 50% 0%, rgba(255,255,255,.15), transparent 70%);
}
.glass {
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
}
.hover-card { transition: transform .2s ease, box-shadow .2s ease; }
.hover-card:hover { transform: translateY(-4px); box-shadow: 0 .6rem 1.2rem rgba(0,0,0,.08); }
.bg-gradient-cta {
  background: linear-gradient(135deg, #6a11cb, #2575fc);
}
</style>
