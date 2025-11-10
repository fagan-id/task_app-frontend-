//import vue router
import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import Home from '@/views/home.vue';
import OrdersIndex from '@/views/orders/index.vue';
import OrdersCreate from '@/views/orders/create.vue';
import OrdersEdit from '@/views/orders/edit.vue';
import LoginView from '@/views/auth/login.vue';
import RegisterView from '@/views/auth/register.vue';


const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
  { path: '/register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
  { path: '/', name: 'home', component: Home, meta: { requiresAuth: true } },
  { path: '/orders', name: 'orders.index', component: OrdersIndex, meta: { requiresAuth: true } },
  { path: '/orders/create', name: 'orders.create', component: OrdersCreate, meta: { requiresAuth: true } },
  { path: '/orders/:id/edit', name: 'orders.edit', component: OrdersEdit, meta: { requiresAuth: true } }
];

//create router
const router = createRouter({
  history: createWebHistory(),
  routes, // <-- routes,
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (!auth.user) {
    try { await auth.fetchUser(); } catch {}
  }
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'home' };
  }
});

export default router;
