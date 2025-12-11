//import vue router
import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import Home from '@/views/home.vue';
import OrdersIndex from '@/views/orders/index.vue';
import OrdersCreate from '@/views/orders/create.vue';
import OrdersEdit from '@/views/orders/edit.vue';
import CommentIndex from '@/views/comments/index.vue';
import CommentsCreate from '@/views/comments/create.vue';
import CommentsEdit from '@/views/comments/edit.vue';
import UserEdit from '@/views/users/edit.vue';
import LoginView from '@/views/auth/login.vue';
import RegisterView from '@/views/auth/register.vue';


const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
  { path: '/register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
  { path: '/', name: 'home', component: Home, meta: { requiresAuth: true } },
  { path: '/orders', name: 'orders.index', component: OrdersIndex, meta: { requiresAuth: true } },
  { path: '/orders/create', name: 'orders.create', component: OrdersCreate, meta: { requiresAuth: true } },
  { path: '/orders/:id/edit', name: 'orders.edit', component: OrdersEdit, meta: { requiresAuth: true } },
  { path: '/comments', name: 'comments.index', component: CommentIndex, meta: { requiresAuth: true } },
  { path: '/comments/create', name: 'comments.create', component: CommentsCreate, meta: { requiresAuth: true } },
  { path: '/comments/:id/edit', name: 'comments.edit', component: CommentsEdit, meta: { requiresAuth: true } },
  { path: '/profile', name: 'users.edit', component: UserEdit, meta: { requiresAuth: true } }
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
