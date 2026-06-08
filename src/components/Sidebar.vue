<template>
  <aside class="sidebar">
    <div class="sidebar-brand">
      <div class="dot">
        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5">
          <rect x="2" y="7" width="20" height="14" rx="3"/>
          <path d="M16 7V5a2 2 0 00-4 0v2M8 11h8"/>
        </svg>
      </div>
      <h1>Cobrança<br>Digital</h1>
      <p>v2.4.1</p>
    </div>

    <nav class="sidebar-nav">
      <div class="nav-label">Menu</div>
      <div 
        v-for="item in menuItems" 
        :key="item.path"
        class="nav-item"
        :class="{ active: currentRoute === item.path }"
        @click="navigate(item.path)"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <component :is="item.icon" />
        </svg>
        {{ item.label }}
      </div>
    </nav>

    <div class="sidebar-footer">
      <div class="agent-card">
        <div class="agent-avatar">A</div>
        <div class="agent-info">
          <div class="agent-name">Agente Principal</div>
          <div class="agent-role">Supervisor</div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const currentRoute = computed(() => route.path);
const user = computed(() => authStore.user);
const isAdmin = computed(() => user.value?.type === 'admin');

const menuItems = computed(() => {
  const items = [
    { path: '/kiosk', label: 'Quiosque do Agente', icon: 'rect' },
    { path: '/dashboard', label: 'Painel do Gestor', icon: 'bars' }
  ];
  
  // Só mostra Utilizadores se for admin
  if (isAdmin.value) {
    items.push({ path: '/users', label: 'Utilizadores', icon: 'users' });
  }
  
  items.push({ path: '/history', label: 'Histórico', icon: 'clock' });
  
  return items;
});

const icons = {
  rect: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>',
  bars: '<path d="M3 3h18v4H3zM3 10h18v4H3zM3 17h18v4H3z"/>',
  users: '<path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'
};

const navigate = (path) => {
  router.push(path);
};
</script>

<style scoped>
.sidebar {
  width: 260px;
  flex-shrink: 0;
  background: #0f172a;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.sidebar::before {
  content: '';
  position: absolute;
  top: -60px;
  left: -60px;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(37,99,235,.35) 0%, transparent 70%);
  pointer-events: none;
}

.sidebar-brand {
  padding: 24px 20px 20px;
  border-bottom: 1px solid rgba(255,255,255,.07);
}

.sidebar-brand .dot {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.sidebar-brand .dot svg {
  width: 16px;
  height: 16px;
}

.sidebar-brand h1 {
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  letter-spacing: .04em;
  text-transform: uppercase;
  line-height: 1.3;
}

.sidebar-brand p {
  font-size: 11px;
  color: rgba(255,255,255,.35);
  margin-top: 2px;
}

.sidebar-nav {
  padding: 16px 12px;
  flex: 1;
}

.nav-label {
  font-size: 10px;
  font-weight: 600;
  color: rgba(255,255,255,.25);
  letter-spacing: .1em;
  text-transform: uppercase;
  padding: 0 8px;
  margin-bottom: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: all .2s;
  color: rgba(255,255,255,.45);
  font-size: 13.5px;
  font-weight: 500;
  margin-bottom: 2px;
}

.nav-item:hover {
  background: rgba(255,255,255,.06);
  color: rgba(255,255,255,.8);
}

.nav-item.active {
  background: #2563eb;
  color: #fff;
  box-shadow: 0 4px 12px rgba(37,99,235,.5);
}

.nav-item svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid rgba(255,255,255,.07);
}

.agent-card {
  display: flex;
  align-items: center;
  gap: 10px;
}

.agent-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #60a5fa, #2563eb);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}

.agent-info {
  overflow: hidden;
}

.agent-name {
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(255,255,255,.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.agent-role {
  font-size: 11px;
  color: rgba(255,255,255,.3);
}
</style>