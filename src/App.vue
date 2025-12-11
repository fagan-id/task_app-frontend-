<template>
  <header :class="['app-header', { scrolled }]">
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container">
        <router-link :to="{ name: 'home' }" class="navbar-brand fw-semibold">
          <span class="brand-pill me-3">X</span>Task Master
        </router-link>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div id="mainNav" class="collapse navbar-collapse">
          <!-- LEFT -->
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item" v-if="isAuthenticated">
              <router-link
                :to="{ name: 'orders.index' }"
                class="nav-link"
                :class="{ active: isActive('orders.index') }"
              >
                Orders
              </router-link>
            </li>
            <li class="nav-item" v-if="isAuthenticated">
              <router-link
                :to="{ name: 'comments.index' }"
                class="nav-link"
                :class="{ active: isActive('comments.index') }"
              >
                Comments
              </router-link>
            </li>
          </ul>

          <!-- RIGHT -->
          <ul class="navbar-nav mb-2 mb-lg-0 align-items-lg-center gap-lg-2">
            <li class="nav-item me-lg-2" v-if="isAuthenticated">
              <router-link
                :to="{ name: 'orders.create' }"
                class="btn btn-primary btn-sm"
              >
                + Create Order
              </router-link>
            </li>

            <li class="nav-item dropdown" v-if="isAuthenticated">
              <a
                class="nav-link dropdown-toggle d-flex align-items-center"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span class="avatar me-2">{{ initials }}</span>
                <span class="d-none d-lg-inline">{{
                  auth.user?.name || "User"
                }}</span>
              </a>
              <ul class="dropdown-menu dropdown-menu-end shadow-sm">
                <li>
                  <router-link class="dropdown-item" :to="{ name: 'home' }">
                    Home
                  </router-link>
                </li>
                <li>
                  <router-link class="dropdown-item" :to="{ name: 'users.edit' }">
                    Edit Profile
                  </router-link>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <button class="dropdown-item text-danger" @click="logout">
                    Logout
                  </button>
                </li>
              </ul>
            </li>

            <li class="nav-item" v-else>
              <router-link
                :to="{ name: 'login' }"
                class="btn btn-outline-light btn-sm"
              >
                Login
              </router-link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  </header>

  <!-- router outlet -->
  <router-view />
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

const isAuthenticated = computed(() => !!auth.isAuthenticated);
const initials = computed(() =>
  (auth.user?.name || "U")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
);

const isActive = (name) => route.name === name;

const logout = () => {
  auth.setUser(null);
  auth.setToken(null);
  router.push({ name: "login" });
};

// sticky glass on scroll
const scrolled = ref(true) // <— dari awal aktif
const onScroll = () => { scrolled.value = window.scrollY > 12 }
onMounted(() => {
  onScroll()
  window.addEventListener("scroll", onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener("scroll", onScroll))
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 1030;
  transition: backdrop-filter .2s ease, background-color .2s ease, box-shadow .2s ease;
  background-color: rgba(24, 36, 72, 0.35);
  backdrop-filter: blur(8px);
}
.app-header.scrolled {
  backdrop-filter: blur(10px);
  background-color: rgba(24, 36, 72, 0.6);
  box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.08);
}
.navbar {
  padding-top: 0.6rem;
  padding-bottom: 0.6rem;
}
.brand-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.6rem;
  background: linear-gradient(135deg, #6a11cb, #2575fc);
  color: #fff;
  font-weight: 700;
  font-size: 0.95rem;
}
.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #ffffff22;
  border: 1px solid #ffffff44;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 0.8rem;
}
.nav-link.active {
  font-weight: 600;
}
</style>
