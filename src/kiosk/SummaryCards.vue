<template>
  <div class="summary-cards">
    <div class="summary-card" :class="{ loading: isLoading }">
      <div class="card-label">
        <span class="label-icon">📊</span>
        Pagamentos Hoje
      </div>
      <div class="card-value" v-if="!isLoading">
        {{ stats.todayCount }}
      </div>
      <div class="card-value skeleton" v-else>---</div>
      <div class="card-trend" v-if="stats.trend && !isLoading">
        <span class="trend-up">↑ {{ stats.trend }}</span> vs ontem
      </div>
    </div>

    <div class="summary-card" :class="{ loading: isLoading }">
      <div class="card-label">
        <span class="label-icon">💰</span>
        Total Arrecadado
      </div>
      <div class="card-value currency" v-if="!isLoading">
        {{ formatMoney(stats.totalAmount) }}
      </div>
      <div class="card-value skeleton" v-else>---</div>
      <div class="card-sub" v-if="!isLoading">
        Meta: {{ formatMoney(stats.goal) }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import api from '../services/api';

const stats = ref({
  todayCount: 0,
  totalAmount: 0,
  goal: 100000,
  trend: null
});

const isLoading = ref(true);
let refreshInterval = null;

const formatMoney = (value) => {
  if (!value && value !== 0) return 'MT 0,00';
  return new Intl.NumberFormat('pt-MZ', { 
    style: 'currency', 
    currency: 'MZN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

const loadStats = async () => {
  try {
    isLoading.value = true;
    
    // Buscar estatísticas da API
    const response = await api.get('/kiosk/stats');
    
    if (response.data) {
      stats.value = {
        todayCount: response.data.today_count || 0,
        totalAmount: response.data.total_amount || 0,
        goal: response.data.goal || 100000,
        trend: response.data.trend || null
      };
    }
    
    console.log('📊 Estatísticas carregadas:', stats.value);
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
    
    // Dados mock para fallback
    stats.value = {
      todayCount: 0,
      totalAmount: 0,
      goal: 100000,
      trend: null
    };
  } finally {
    isLoading.value = false;
  }
};

// Recarregar estatísticas externamente (ex: após pagamento)
const reloadStats = () => {
  loadStats();
};

// Expor função para ser chamada pelo componente pai
defineExpose({
  reloadStats
});

// Atualizar a cada 30 segundos
onMounted(() => {
  loadStats();
  refreshInterval = setInterval(loadStats, 30000);
});

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
});
</script>

<style scoped>
.summary-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 20px;
}

.summary-card {
  background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%);
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.summary-card.loading {
  opacity: 0.6;
}

.card-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.label-icon {
  font-size: 14px;
}

.card-value {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  font-family: monospace;
}

.card-value.currency {
  font-size: 20px;
  color: #2563eb;
}

.card-value.skeleton {
  background: #e5e7eb;
  height: 32px;
  border-radius: 6px;
  animation: pulse 1.5s ease-in-out infinite;
}

.card-trend {
  font-size: 11px;
  color: #6b7280;
  margin-top: 8px;
}

.trend-up {
  color: #10b981;
  font-weight: 600;
}

.card-sub {
  font-size: 11px;
  color: #9ca3af;
  margin-top: 8px;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>