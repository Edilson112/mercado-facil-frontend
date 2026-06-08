<template>
  <div class="gestor-container">
    <div class="page-header">
      <h1>Painel do Gestor</h1>
      <span class="badge">● Online</span>
    </div>

    <!-- Cards de estatísticas -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-info">
          <div class="stat-value">{{ formatMoney(realStats.weeklyAmount) }}</div>
          <div class="stat-label">Arrecadado na semana</div>
          <div class="stat-trend positive" v-if="realStats.weeklyTrend">↑ +{{ realStats.weeklyTrend }}%</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <div class="stat-value">{{ realStats.activeVendors }}</div>
          <div class="stat-label">Vendedores ativos</div>
          <div class="stat-trend positive" v-if="realStats.vendorTrend">↑ +{{ realStats.vendorTrend }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ realStats.complianceRate }}%</div>
          <div class="stat-label">Taxa de adimplência</div>
          <div class="stat-trend positive" v-if="realStats.complianceTrend">↑ +{{ realStats.complianceTrend }} p.p.</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">⚠️</div>
        <div class="stat-info">
          <div class="stat-value">{{ realStats.overdue }}</div>
          <div class="stat-label">Em atraso (NUIs)</div>
          <div class="stat-trend negative" v-if="realStats.overdueTrend">↓ {{ realStats.overdueTrend }}</div>
        </div>
      </div>
    </div>

    <!-- Boletim semanal -->
    <div class="cards-grid">
      <div class="card">
        <div class="card-header">
          <div class="card-icon">📧</div>
          <div>
            <h3>Boletim de segunda-feira</h3>
            <p>Resumo semanal enviado por e-mail com PDF anexo</p>
          </div>
        </div>
        <div class="card-body">
          <div class="config-row">
            <div class="config-label">Frequência</div>
            <div class="config-value">Toda segunda-feira</div>
          </div>
          <div class="config-row">
            <div class="config-label">Horário de envio</div>
            <div class="config-value">08:00 AM</div>
          </div>
          <div class="config-row">
            <div class="config-label">Destinatários</div>
            <div class="config-value">
              <input type="text" v-model="emailRecipients" class="email-input" />
            </div>
          </div>
          <button class="btn-save" @click="saveConfig" :disabled="saving">
            {{ saving ? 'Salvando...' : 'Salvar configuração' }}
          </button>
        </div>
      </div>

      <!-- Conteúdo do PDF -->
      <div class="card">
        <div class="card-header">
          <div class="card-icon">📄</div>
          <div>
            <h3>Conteúdo do PDF</h3>
            <p>Informações incluídas no boletim semanal</p>
          </div>
        </div>
        <div class="card-body">
          <div class="pdf-preview">
            <div class="pdf-title">Total arrecadado na semana</div>
            <div class="pdf-amount">{{ formatMoney(realStats.weeklyAmount) }}</div>
            <div class="pdf-divider"></div>
            <div class="pdf-title">Distribuição por canal</div>
            <div class="channel-stats">
              <div class="channel-item" v-for="channel in realChannels" :key="channel.name">
                <span class="channel-name">{{ channel.name }}</span>
                <span class="channel-percent">{{ channel.percent }}%</span>
                <div class="progress-bar"><div class="progress" :style="{ width: channel.percent + '%' }"></div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabela NUIs em atraso -->
    <div class="table-section">
      <div class="table-header">
        <h3>📋 NUIs em atraso</h3>
        <p>Aparecem destacados no boletim semanal</p>
      </div>
      <div class="card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>NUI</th>
                <th>Vendedor</th>
                <th>Banca</th>
                <th>Dias</th>
                <th>Em dívida</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="vendor in realOverdueVendors" :key="vendor.id">
                <td class="nui">{{ vendor.nui }}</td>
                <td>{{ vendor.full_name }}</td>
                <td>{{ vendor.location || '-' }}</td>
                <td class="days">{{ vendor.overdue_days }} dias</td>
                <td class="amount">{{ formatMoney(vendor.account?.balance || 0) }}</td>
              </tr>
              <tr v-if="realOverdueVendors.length === 0 && !loading">
                <td colspan="5" class="empty-row">Nenhum vendedor em atraso</td>
              </tr>
               <tr v-if="loading && realOverdueVendors.length === 0">
                <td colspan="5" class="empty-row">Carregando...</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Histórico de boletins -->
    <div class="history-section">
      <div class="table-header">
        <h3>📜 Histórico de boletins enviados</h3>
      </div>
      <div class="history-list">
        <div class="history-item" v-for="report in realReportHistory" :key="report.id">
          <div class="history-info">
            <div class="history-week">{{ report.week }}</div>
            <div class="history-detail">{{ report.detail }}</div>
          </div>
          <button class="btn-pdf" @click="downloadPDF(report)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
            PDF
          </button>
        </div>
        <div class="history-item" v-if="realReportHistory.length === 0 && !loading">
          <div class="history-info">
            <div class="history-week">Nenhum boletim enviado ainda</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';
import { useAppStore } from '../stores/appStore'; 

// Estado
const appStore = useAppStore();
const loading = ref(true);
const saving = ref(false);
const emailRecipients = ref('director@cobranca.mz, supervisor@cobranca.mz');

// Dados reais
const realStats = ref({
  weeklyAmount: 0,
  weeklyTrend: 0,
  activeVendors: 0,
  vendorTrend: 0,
  complianceRate: 0,
  complianceTrend: 0,
  overdue: 0,
  overdueTrend: 0
});

const realChannels = ref([
  { name: 'SMS', percent: 0 },
  { name: 'USSD', percent: 0 },
  { name: 'Dinheiro', percent: 0 }
]);

const realOverdueVendors = ref([]);
const realReportHistory = ref([]);

const formatMoney = (value) => {
  if (!value && value !== 0) return '0 MZN';
  return new Intl.NumberFormat('pt-MZ', { 
    style: 'currency', 
    currency: 'MZN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

// Carregar dados do dashboard
// Carregar dados do dashboard
const loadDashboardData = async () => {
  try {
    // Buscar vendedores que têm conta
    const vendorsRes = await api.get('/vendors');
    const allVendors = vendorsRes.data.data || vendorsRes.data || [];
    
    // Buscar transações
    const transactionsRes = await api.get('/transactions/list');
    const transactions = transactionsRes.data.data || transactionsRes.data || [];
    
    // ========== CORREÇÃO DO TOTAL ARRECADADO NA SEMANA ==========
    // Calcular arrecadado na semana (de segunda a domingo)
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = domingo, 1 = segunda, ...
    
    // Calcular o início da semana (segunda-feira)
    const startOfWeek = new Date(today);
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startOfWeek.setDate(today.getDate() - daysToMonday);
    startOfWeek.setHours(0, 0, 0, 0);
    
    // Calcular o fim da semana (domingo)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    // Filtrar transações da semana
    const weeklyTransactions = transactions.filter(t => {
      const transDate = new Date(t.created_at);
      return transDate >= startOfWeek && transDate <= endOfWeek;
    });
    
    // Somar os valores
    const weeklyAmount = weeklyTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    // ========== CALCULAR TREND (comparação com semana anterior) ==========
    const startOfLastWeek = new Date(startOfWeek);
    startOfLastWeek.setDate(startOfWeek.getDate() - 7);
    
    const endOfLastWeek = new Date(endOfWeek);
    endOfLastWeek.setDate(endOfWeek.getDate() - 7);
    
    const lastWeekTransactions = transactions.filter(t => {
      const transDate = new Date(t.created_at);
      return transDate >= startOfLastWeek && transDate <= endOfLastWeek;
    });
    
    const lastWeekAmount = lastWeekTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    let weeklyTrend = 0;
    if (lastWeekAmount > 0) {
      weeklyTrend = Math.round(((weeklyAmount - lastWeekAmount) / lastWeekAmount) * 100);
    } else if (weeklyAmount > 0) {
      weeklyTrend = 100;
    }
    
    // Total de vendedores com conta (ativos)
    const activeVendors = allVendors.length;
    
    // Vendedores em atraso (com balance > 0)
    const overdueVendors = allVendors.filter(v => v.account?.balance > 0);
    const overdueCount = overdueVendors.length;
    
    // Taxa de adimplência
    const complianceRate = activeVendors > 0 
      ? Math.round(((activeVendors - overdueCount) / activeVendors) * 100) 
      : 100;
    
    // Distribuição por canal
    const channelTotals = {
      'Dinheiro': 0,
      'SMS': 0,
      'USSD': 0,
      'Transferência': 0
    };
    
    const getChannelName = (id) => {
      const channels = { 1: 'Dinheiro', 2: 'SMS', 3: 'USSD', 4: 'Transferência' };
      return channels[id] || 'Desconhecido';
    };
    
    transactions.forEach(t => {
      const channelName = getChannelName(t.origin_channel_id);
      if (channelTotals[channelName] !== undefined) {
        channelTotals[channelName] += parseFloat(t.amount);
      }
    });
    
    const totalAmount = transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const channelDistribution = Object.keys(channelTotals).map(name => ({
      name: name,
      percent: totalAmount > 0 ? Math.round((channelTotals[name] / totalAmount) * 100) : 0
    }));
    
    // Atualizar os dados
    realStats.value = {
      weeklyAmount: weeklyAmount,
      weeklyTrend: weeklyTrend,
      activeVendors: activeVendors,
      vendorTrend: 0,
      complianceRate: complianceRate,
      complianceTrend: 0,
      overdue: overdueCount,
      overdueTrend: 0
    };
    
    realChannels.value = channelDistribution;
    
    console.log('📊 Dashboard carregado:', {
      semana: startOfWeek.toLocaleDateString() + ' a ' + endOfWeek.toLocaleDateString(),
      arrecadado: weeklyAmount,
      trend: weeklyTrend,
      vendedoresAtivos: activeVendors,
      emAtraso: overdueCount,
      adimplencia: complianceRate + '%'
    });
    
  } catch (error) {
    console.error('Erro carregar dashboard:', error);
  }
};

// Função auxiliar para pegar nome do canal
const getChannelName = (id) => {
  const channels = { 1: 'Dinheiro', 2: 'SMS', 3: 'USSD', 4: 'Transferência' };
  return channels[id] || 'Desconhecido';
};
// Carregar vendedores em atraso
const loadOverdueVendors = async () => {
  try {
    const res = await api.get('/vendors/overdue');
    if (res.data && res.data.data) {
      realOverdueVendors.value = res.data.data;
    } else if (res.data && Array.isArray(res.data)) {
      realOverdueVendors.value = res.data;
    }
  } catch (error) {
    console.error('Erro carregar vendedores em atraso:', error);
  }
};

// Carregar histórico de boletins
const loadReportHistory = async () => {
  try {
    const res = await api.get('/reports/history');
    if (res.data && res.data.data) {
      realReportHistory.value = res.data.data;
    } else if (res.data && Array.isArray(res.data)) {
      realReportHistory.value = res.data;
    }
  } catch (error) {
    console.error('Erro carregar histórico:', error);
  }
};

const saveConfig = async () => {
  saving.value = true;
  try {
    await api.post('/reports/config', {
      recipients: emailRecipients.value,
      frequency: 'weekly',
      time: '08:00'
    });
    alert('Configuração salva com sucesso!');
  } catch (error) {
    alert('Erro ao salvar configuração');
  } finally {
    saving.value = false;
  }
};

const downloadPDF = (report) => {
  if (report.pdf_url && report.pdf_url !== '#') {
    window.open(report.pdf_url, '_blank');
  } else {
    alert('PDF em desenvolvimento');
  }
};

// Carregar tudo
const loadAllData = async () => {
  loading.value = true;
  await Promise.all([
    loadDashboardData(),
    loadOverdueVendors(),
    loadReportHistory()
  ]);
  loading.value = false;
};

const handlePaymentSuccess = (paymentData) => {
  console.log('💳 Pagamento processado:', paymentData);
  showNotification('Pagamento registado com sucesso!', 'success');
  loadTransactions(); // Recarrega a tabela após pagamento
  
  // 🔄 DISPARA ATUALIZAÇÃO PARA O DASHBOARD
  appStore.triggerRefresh();
};

onMounted(() => {
  loadAllData();
});
</script>

<style scoped>
/* Seu CSS original permanece EXATAMENTE igual - NENHUMA ALTERAÇÃO */
.gestor-container {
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

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.stat-icon {
  width: 48px;
  height: 48px;
  background: #dbeafe;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.stat-trend {
  font-size: 11px;
  margin-top: 6px;
  font-weight: 500;
}

.stat-trend.positive {
  color: #10b981;
}

.stat-trend.negative {
  color: #ef4444;
}

/* Cards Grid */
.cards-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 32px;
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

.config-row {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.config-label {
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
}

.config-value {
  font-size: 13px;
  color: #111827;
  font-weight: 500;
}

.email-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
}

.email-input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37,99,235,0.1);
}

.btn-save {
  margin-top: 20px;
  width: 100%;
  padding: 10px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-save:hover {
  background: #1d4ed8;
}

/* PDF Preview */
.pdf-preview {
  background: #f9fafb;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
}

.pdf-title {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.pdf-amount {
  font-size: 32px;
  font-weight: 700;
  color: #2563eb;
  margin: 8px 0;
}

.pdf-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 16px 0;
}

.channel-stats {
  margin-top: 12px;
}

.channel-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.channel-name {
  width: 70px;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.channel-percent {
  width: 45px;
  font-size: 13px;
  font-weight: 600;
  color: #2563eb;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress {
  height: 100%;
  background: #2563eb;
  border-radius: 4px;
}

/* Table Section */
.table-section, .history-section {
  margin-top: 32px;
}

.table-header {
  margin-bottom: 16px;
}

.table-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.table-header p {
  font-size: 12px;
  color: #6b7280;
}

.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  padding: 12px 16px;
  background: #f9fafb;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.data-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
}

.data-table .nui {
  font-weight: 600;
  color: #2563eb;
}

.data-table .days {
  color: #dc2626;
  font-weight: 500;
}

.data-table .amount {
  font-weight: 600;
  color: #111827;
}

.empty-row {
  text-align: center;
  padding: 40px !important;
  color: #9ca3af;
}

/* History List */
.history-list {
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
}

.history-item:last-child {
  border-bottom: none;
}

.history-week {
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.history-detail {
  font-size: 12px;
  color: #6b7280;
}

.btn-pdf {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-pdf:hover {
  background: #e5e7eb;
}

.btn-pdf svg {
  width: 14px;
  height: 14px;
}

/* Responsive */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .cards-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>