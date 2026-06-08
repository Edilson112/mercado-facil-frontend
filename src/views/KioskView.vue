<template>
  <div>
    <div class="kiosk-container">
      <div class="page-header">
        <h1>Registar Pagamento</h1>
        <span class="badge">● Online</span>
      </div>

      <div class="two-col">
        <!-- Coluna Esquerda - Busca de Vendedor -->
        <div class="card">
          <div class="card-header">
            <div class="card-icon">👤</div>
            <div>
              <h3>Identificar Vendedor</h3>
              <p>Busque pelo vendedor antes de registar</p>
            </div>
          </div>
          <div class="card-body">
            <VendorSearch 
              @vendor-found="handleVendorFound"
              @vendor-cleared="handleVendorCleared"
            />
            <SummaryCards ref="summaryCardsRef" />
          </div>
        </div>

        <!-- Coluna Direita - Detalhes do Pagamento -->
        <div class="card">
          <div class="card-header">
            <div class="card-icon">💳</div>
            <div>
              <h3>Detalhes do Pagamento</h3>
              <p>Preencha as informações da cobrança</p>
            </div>
          </div>
          <div class="card-body">
            <div v-if="!selectedVendor" class="warning-message">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 8v4M12 16h.01"/>
              </svg>
              <span>Selecione um vendedor primeiro</span>
            </div>
            
            <div v-else class="selected-vendor-info">
              <div class="selected-vendor-header">
                <div class="selected-vendor-avatar">{{ getInitials(selectedVendor.full_name) }}</div>
                <div class="selected-vendor-details">
                  <div class="selected-vendor-name">{{ selectedVendor.full_name }}</div>
                  <div class="selected-vendor-meta">
                    NUI: {{ selectedVendor.nui }} | Tel: {{ selectedVendor.phone_number }}
                  </div>
                  <div class="selected-vendor-balance">
                    Multa/taxa a pagar: {{ formatMoney(selectedVendor.account?.balance || 0) }}
                  </div>
                </div>
              </div>
            </div>
            
            <PaymentForm 
              v-if="selectedVendor"
              :vendor="selectedVendor"
              @payment-success="handlePaymentSuccess"
            />
          </div>
        </div>
      </div>

      <!-- TABELA DE TRANSAÇÕES -->
      <div class="transactions-section">
        <div class="transactions-header">
          <h3>📋 Últimas Transações</h3>
          <button class="refresh-btn" @click="loadTransactions" :disabled="loading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M23 4v6h-6M1 20v-6h6"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
            {{ loading ? 'Carregando...' : 'Atualizar' }}
          </button>
        </div>

        <div class="transactions-card">
          <div class="table-wrapper">
            <table class="transactions-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Data</th>
                  <th>Valor</th>
                  <th>Canal</th>
                  <th>Status</th>
                  <th>Observação</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="trans in transactions" :key="trans.id">
                  <td class="id">{{ trans.id }}</td>
                  <td class="date">{{ formatDate(trans.created_at) }}</td>
                  <td class="amount">{{ formatMoney(trans.amount) }}</td>
                  <td class="channel">
                    <span class="badge" :class="getChannelClass(trans.origin_channel_id)">
                      {{ getChannelName(trans.origin_channel_id) }}
                    </span>
                  </td>
                  <td class="status">
                    <span class="badge-status" :class="getStatusClass(trans.status)">
                      {{ getStatusText(trans.status) }}
                    </span>
                  </td>
                  <td class="note">{{ trans.observacao || '-' }}</td>
                </tr>
                <tr v-if="transactions.length === 0 && !loading">
                  <td colspan="6" class="empty">Nenhuma transação encontrada</td>
                </tr>
                <tr v-if="loading">
                  <td colspan="6" class="loading">Carregando...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Toast Notification -->
      <transition name="toast">
        <div v-if="showToast" class="toast" :class="toastType">
          <div class="toast-dot"></div>
          {{ toastMessage }}
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import VendorSearch from '../kiosk/VendorSearch.vue';
import PaymentForm from '../kiosk/PaymentForm.vue';
import SummaryCards from '../kiosk/SummaryCards.vue';
import { useAppStore } from '../stores/appStore';
import api from '../services/api';

const appStore = useAppStore();
const summaryCardsRef = ref(null);
const selectedVendor = ref(null);
const showToast = ref(false);
const toastMessage = ref('');
const toastType = ref('success');
const transactions = ref([]);
const loading = ref(false);

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

const formatMoney = (value) => {
  if (!value && value !== 0) return 'MT 0,00';
  return new Intl.NumberFormat('pt-MZ', { 
    style: 'currency', 
    currency: 'MZN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

const formatDate = (date) => {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleDateString('pt-MZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const getChannelName = (id) => {
  const channels = { 1: 'Dinheiro', 2: 'SMS', 3: 'USSD', 4: 'Transferência' };
  return channels[id] || 'Desconhecido';
};

const getChannelClass = (id) => {
  const classes = { 1: 'cash', 2: 'sms', 3: 'ussd', 4: 'transfer' };
  return classes[id] || 'default';
};

const getStatusText = (status) => {
  const texts = { 'pending': 'Pendente', 'completed': 'Concluído', 'failed': 'Falhou' };
  return texts[status] || status;
};

const getStatusClass = (status) => {
  const classes = { 'pending': 'pending', 'completed': 'completed', 'failed': 'failed' };
  return classes[status] || 'default';
};

const loadTransactions = async () => {
  loading.value = true;
  try {
    const res = await api.get('/transactions/list');
    transactions.value = res.data.data || res.data || [];
  } catch (error) {
    console.error('Erro ao carregar transações:', error);
  } finally {
    loading.value = false;
  }
};

const handleVendorFound = (vendor) => {
  console.log('✅ Vendedor selecionado:', vendor);
  selectedVendor.value = vendor;
  showNotification(`Vendedor ${vendor.full_name} selecionado!`, 'success');
};

const handleVendorCleared = () => {
  console.log('❌ Vendedor removido');
  selectedVendor.value = null;
};

const handlePaymentSuccess = (paymentData) => {
  console.log('💳 Pagamento processado:', paymentData);
  
  // Atualiza o saldo do vendedor selecionado
  if (selectedVendor.value && paymentData.new_balance !== undefined) {
    selectedVendor.value.account.balance = paymentData.new_balance;
  }
  
  showNotification('Pagamento registado com sucesso!', 'success');
  loadTransactions();
  
  // Atualiza os cards de estatísticas
  if (summaryCardsRef.value) {
    summaryCardsRef.value.reloadStats();
  }
  
  // Dispara atualização para o Dashboard
  appStore.triggerRefresh();
};

const showNotification = (message, type = 'success') => {
  toastMessage.value = message;
  toastType.value = type;
  showToast.value = true;
  setTimeout(() => {
    showToast.value = false;
  }, 3000);
};

  


onMounted(() => {
  loadTransactions();
});
</script>

<style scoped>
.kiosk-container {
  width: 100%;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.badge {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
  background: #dcfce7;
  color: #15803d;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1.35fr;
  gap: 24px;
}

.card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.card-header {
  padding: 20px;
  border-bottom: 1px solid #f3f4f6;
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-icon {
  width: 40px;
  height: 40px;
  background: #dbeafe;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.card-header h3 {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
}

.card-header p {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

.card-body {
  padding: 20px;
}

.warning-message {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
  background: #fef3c7;
  border-radius: 12px;
  color: #92400e;
  font-weight: 500;
  margin-bottom: 20px;
}

.selected-vendor-info {
  margin-bottom: 20px;
}

.selected-vendor-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 12px;
}

.selected-vendor-avatar {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  background: linear-gradient(135deg, #34d399, #059669);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}

.selected-vendor-details {
  flex: 1;
}

.selected-vendor-name {
  font-size: 16px;
  font-weight: 700;
  color: #15803d;
}

.selected-vendor-meta {
  font-size: 12px;
  color: #16a34a;
  margin-top: 2px;
}

.selected-vendor-balance {
  font-size: 14px;
  font-weight: 600;
  color: #2563eb;
  margin-top: 5px;
}

/* Transações Section */
.transactions-section {
  margin-top: 32px;
}

.transactions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.transactions-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
}

.refresh-btn svg {
  width: 14px;
  height: 14px;
}

.transactions-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.table-wrapper {
  overflow-x: auto;
}

.transactions-table {
  width: 100%;
  border-collapse: collapse;
}

.transactions-table th {
  padding: 12px 16px;
  background: #f9fafb;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.transactions-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
}

.transactions-table .id {
  font-weight: 600;
  color: #2563eb;
}

.transactions-table .amount {
  font-weight: 600;
}

/* Badges */
.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.badge.cash { background: #dcfce7; color: #15803d; }
.badge.sms { background: #dbeafe; color: #1d4ed8; }
.badge.ussd { background: #fef3c7; color: #92400e; }
.badge.transfer { background: #e9d5ff; color: #6b21a5; }
.badge.default { background: #f3f4f6; color: #374151; }

.badge-status {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.badge-status.completed { background: #dcfce7; color: #15803d; }
.badge-status.pending { background: #fef3c7; color: #92400e; }
.badge-status.failed { background: #fee2e2; color: #dc2626; }
.badge-status.default { background: #f3f4f6; color: #374151; }

.empty, .loading {
  text-align: center;
  color: #9ca3af;
  padding: 40px !important;
}

.toast {
  position: fixed;
  bottom: 28px;
  right: 28px;
  background: #111827;
  color: #fff;
  padding: 14px 20px;
  border-radius: 12px;
  font-size: 13.5px;
  font-weight: 500;
  box-shadow: 0 10px 40px rgba(0,0,0,.25);
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 999;
}

.toast.success {
  background: #10b981;
}

.toast.error {
  background: #ef4444;
}

.toast-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
  flex-shrink: 0;
}

.toast-enter-active,
.toast-leave-active {
  transition: all .3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(16px);
}
</style>