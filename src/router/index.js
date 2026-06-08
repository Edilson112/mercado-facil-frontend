import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import LoginView from '../views/LoginView.vue';
import MainLayout from '../layouts/MainLayout.vue';
import KioskView from '../views/KioskView.vue';
import DashboardView from '../views/DashboardView.vue';
import UsersView from '../views/UsersView.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/kiosk' },
      { path: '/kiosk', name: 'Kiosk', component: KioskView },
      { path: '/dashboard', name: 'Dashboard', component: DashboardView },
      { 
        path: '/users', 
        name: 'Users', 
        component: UsersView,
        meta: { requiresAuth: true, requiresAdmin: true }  // ← ADICIONE ESTA LINHA
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const user = authStore.user;

  // Se requer autenticação e não está logado
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login');
  } 
  // Se requer admin e o usuário não é admin
  else if (to.meta.requiresAdmin && user?.type !== 'admin') {
    next('/kiosk');  // Redireciona para o quiosque
  }
  // Se está na página de login e está logado
  else if (to.path === '/login' && isAuthenticated) {
    next('/kiosk');
  } 
  else {
    next();
  }
});

export default router;