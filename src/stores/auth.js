import { defineStore } from "pinia";
import api from '../api/index'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('auth_user') || 'null'),
    token: localStorage.getItem('auth_token') || null,
    loading: false,
    error: null,
  }),
  getters: {
    isAuthenticated: (s) => !!s.user && !!s.token,
  },
  actions: {
    setUser(u) {
      this.user = u;
      if (u) localStorage.setItem('auth_user', JSON.stringify(u));
      else localStorage.removeItem('auth_user');
    },
    setToken(t) {
      this.token = t;
      if (t) {
        localStorage.setItem('auth_token', t);
        api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
      } else {
        localStorage.removeItem('auth_token');
        delete api.defaults.headers.common['Authorization'];
      }
    },

    // call this once on app boot (e.g., in main.js) to restore header
    hydrate() {
      if (this.token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
      }
    },

    async fetchUser() {
      try {
        const { data } = await api.get('/api/user');
        this.setUser(data);
        return data;
      } catch (e) {
        this.setUser(null);
        throw e;
      }
    },

    async login(credentials) {
      this.loading = true;
      this.error = null;
      try {
        const res = await api.post('/api/login', credentials);
        const token = res?.data?.data?.token;
        if (!token) throw new Error('No token in response');
    
        this.setToken(token);                  
        await this.fetchUser();                
      } catch (e) {
        this.error = e?.response?.data?.message || 'Login failed';
        this.setToken(null);
        this.setUser(null);
        throw e;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      try { await api.post('/api/logout'); } catch {}
      this.setToken(null);
      this.setUser(null);
    },
  },
});
