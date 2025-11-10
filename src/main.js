import { createApp } from 'vue';
import { createPinia } from 'pinia'
// import './style.css'
import App from './App.vue';

//import config router
import router from './router'

//create App Vue
const app = createApp(App);

app.use(createPinia());

import { useAuthStore } from './stores/auth';
const auth = useAuthStore();
auth.hydrate();

app.use(router);
app.mount('#app');

// createApp(App).use(createPinia()).use(router).mount('#app')