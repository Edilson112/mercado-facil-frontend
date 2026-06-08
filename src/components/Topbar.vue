<template>
  <header class="topbar">
    <div class="topbar-left">
      <div class="page-breadcrumb">
        Sistema / <span>{{ currentPage }}</span>
      </div>
    </div>
    <div class="topbar-right">
      <div class="date-time">
        <i class="calendar-icon">📅</i>
        {{ formattedDate }}
      </div>
      <button class="help-btn" @click="showHelp">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01"/>
        </svg>
        Ajuda
      </button>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const currentPage = computed(() => {
  const pages = {
    '/kiosk': 'Quiosque do Agente',
    '/dashboard': 'Painel do Gestor',
    '/history': 'Histórico'
  };
  return pages[route.path] || 'Quiosque do Agente';
});

const formattedDate = computed(() => {
  const d = new Date();
  return d.toLocaleDateString('pt-MZ', { 
    weekday: 'short', 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

const showHelp = () => {
  alert('Documentação do sistema\n\nPara suporte, contacte: suporte@cobrancadigital.com');
};
</script>

<style scoped>
.topbar {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 28px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-breadcrumb {
  font-size: 13px;
  color: #9ca3af;
}

.page-breadcrumb span {
  color: #111827;
  font-weight: 600;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.date-time {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: #6b7280;
  background: #f3f4f6;
  padding: 6px 12px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.calendar-icon {
  font-size: 14px;
}

.help-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all .2s;
}

.help-btn:hover {
  background: #bfdbfe;
}

.help-btn svg {
  width: 14px;
  height: 14px;
}
</style>