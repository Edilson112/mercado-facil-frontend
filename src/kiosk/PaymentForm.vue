<template>
  <div class="payment-form">
    <!-- Informação do Vendedor Selecionado -->
    <div v-if="vendor" class="vendor-info-card">
      <div class="vendor-info-header">
        <div class="vendor-info-icon">💰</div>
        <div class="vendor-info-content">
          <div class="vendor-info-title">Pagamento para:</div>
          <div class="vendor-info-name">{{ vendor.full_name }}</div>
          <div class="vendor-info-details">
            <span>📄 NUI: {{ vendor.nui }}</span>
            <span>📞 Tel: {{ vendor.phone_number }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Valor -->
    <div class="field">
      <label class="field-label">
        <span class="label-icon">💵</span>
        Valor (MT)
        <span class="required">*</span>
      </label>
      <div class="input-wrap">
        <span class="input-prefix">MT</span>
        <input
          v-model="formData.amount"
          type="number"
          class="field-input has-prefix large"
          :class="{ 'input-error': errors.amount }"
          placeholder="0,00"
          min="0"
          step="0.01"
          @input="validateAmount"
        />
      </div>
      <span v-if="errors.amount" class="error-message">{{ errors.amount }}</span>
      <div class="suggested-values" v-if="!formData.amount">
        <button type="button" @click="setAmount(100)" class="suggest-btn">MT 100</button>
        <button type="button" @click="setAmount(500)" class="suggest-btn">MT 500</button>
        <button type="button" @click="setAmount(1000)" class="suggest-btn">MT 1.000</button>
        <button type="button" @click="setAmount(5000)" class="suggest-btn">MT 5.000</button>
      </div>
    </div>

    <!-- Canal de Pagamento -->
    <div class="field">
      <label class="field-label">
        <span class="label-icon">📱</span>
        Canal de Pagamento
        <span class="required">*</span>
      </label>
      <div class="channel-grid">
        <div
          v-for="channel in channels"
          :key="channel.key"
          class="channel-btn"
          :class="{ active: formData.channel === channel.key }"
          @click="formData.channel = channel.key"
        >
          <div class="channel-icon">{{ channel.icon }}</div>
          <div class="channel-label">{{ channel.label }}</div>
        </div>
      </div>
    </div>

    <!-- Período -->
    <div class="field">
      <label class="field-label">
        <span class="label-icon">📅</span>
        Período
      </label>
      <div class="period-group">
        <button
          v-for="period in periods"
          :key="period.key"
          class="period-btn"
          :class="{ active: formData.period === period.key }"
          @click="formData.period = period.key"
        >
          {{ period.label }}
        </button>
      </div>
    </div>

    <div class="divider"></div>

    <!-- Observação -->
    <div class="field">
      <label class="field-label">
        <span class="label-icon">📝</span>
        Observação
      </label>
      <textarea 
        v-model="formData.notes" 
        class="field-input" 
        rows="3" 
        placeholder="Notas adicionais sobre o pagamento..."
        maxlength="500"
      ></textarea>
      <div class="char-counter">{{ formData.notes.length }}/500</div>
    </div>

    <!-- Comprovante -->
    <div class="field">
      <label class="field-label">
        <span class="label-icon">📎</span>
        Comprovante
      </label>
      <div
        class="upload-area"
        :class="{ drag: isDragging, 'has-file': uploadedFile }"
        @click="triggerUpload"
        @dragover.prevent="isDragging = true"
        @dragleave="isDragging = false"
        @drop.prevent="onDrop"
      >
        <div class="upload-icon">
          <svg v-if="!uploadedFile" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2.5">
            <path d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <div class="upload-text" v-if="!uploadedFile">
          <strong>Clique para enviar</strong> ou arraste aqui
        </div>
        <div class="upload-text" v-else>{{ uploadedFile }}</div>
        <div class="upload-hint" v-if="!uploadedFile">PNG, JPG, PDF até 5MB</div>
      </div>
      <input type="file" ref="fileInput" style="display:none" @change="onFileSelect" accept=".png,.jpg,.jpeg,.pdf">
    </div>

    <!-- Resumo do Pagamento -->
    <div class="payment-summary" v-if="formData.amount > 0">
      <div class="summary-title">Resumo do Pagamento</div>
      <div class="summary-row">
        <span>Valor:</span>
        <strong>{{ formatMoney(formData.amount) }}</strong>
      </div>
      <div class="summary-row">
        <span>Canal:</span>
        <strong>{{ getChannelLabel(formData.channel) }}</strong>
      </div>
      <div class="summary-row total">
        <span>Total a Pagar:</span>
        <strong class="total-value">{{ formatMoney(formData.amount) }}</strong>
      </div>
    </div>

    <!-- Botão de Submissão -->
    <button class="btn-submit" @click="submitPayment" :disabled="!isValid || isSubmitting">
      <svg v-if="!isSubmitting" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M5 12l5 5L20 7"/>
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spinner">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2a10 10 0 1 0 10 10"/>
      </svg>
      {{ isSubmitting ? 'Processando...' : 'Registar Pagamento' }}
    </button>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import api from '../services/api';

const props = defineProps({
  vendor: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['payment-success']);

// Estado do formulário
const formData = ref({
  amount: '',
  channel: 'cash',
  period: 'monthly',
  notes: ''
});

const errors = ref({
  amount: ''
});

const isSubmitting = ref(false);
const isDragging = ref(false);
const uploadedFile = ref('');
const uploadedFileData = ref(null);
const fileInput = ref(null);

// Opções
const channels = [
  { key: 'cash', label: 'Dinheiro', icon: '💵' },
  { key: 'sms', label: 'SMS', icon: '📱' },
  { key: 'ussd', label: 'USSD', icon: '📲' },
  { key: 'transfer', label: 'Transferência', icon: '🏦' }
];

const periods = [
  { key: 'daily', label: 'Diário' },
  { key: 'weekly', label: 'Semanal' },
  { key: 'monthly', label: 'Mensal' }
];

// Validações
const isValid = computed(() => {
  return props.vendor && 
         formData.value.amount > 0 && 
         !errors.value.amount;
});

// Formatar moeda
const formatMoney = (value) => {
  if (!value && value !== 0) return 'MT 0,00';
  return new Intl.NumberFormat('pt-MZ', { 
    style: 'currency', 
    currency: 'MZN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

// Validar valor
const validateAmount = () => {
  const amount = parseFloat(formData.value.amount);
  if (isNaN(amount) || amount <= 0) {
    errors.value.amount = 'Digite um valor válido maior que zero';
    return false;
  }
  if (amount > 1000000) {
    errors.value.amount = 'Valor máximo permitido é MT 1.000.000';
    return false;
  }
  errors.value.amount = '';
  return true;
};

// Setar valor sugerido
const setAmount = (value) => {
  formData.value.amount = value;
  validateAmount();
};

// Obter label do canal
const getChannelLabel = (key) => {
  const channel = channels.find(c => c.key === key);
  return channel ? channel.label : key;
};

// Mapear canal para ID do origin_channel_id
const getOriginChannelId = (channelKey) => {
  const channelMap = {
    'cash': 1,
    'sms': 2,
    'ussd': 3,
    'transfer': 4
  };
  return channelMap[channelKey] || 1;
};

// Upload
const triggerUpload = () => {
  fileInput.value?.click();
};

const onFileSelect = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB');
      return;
    }
    uploadedFile.value = file.name;
    uploadedFileData.value = file;
  }
};

const onDrop = (e) => {
  isDragging.value = false;
  const file = e.dataTransfer.files[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB');
      return;
    }
    uploadedFile.value = file.name;
    uploadedFileData.value = file;
  }
};

// Submeter pagamento
const submitPayment = async () => {
  if (!isValid.value || isSubmitting.value) return;
  
  if (!validateAmount()) return;
  
  isSubmitting.value = true;
  
  try {
    const response = await api.post('/payments/cash', {
      nui: props.vendor.nui,
      amount: parseFloat(formData.value.amount),
      origin_channel_id: getOriginChannelId(formData.value.channel),
      observacao: formData.value.notes
    });
    
    console.log('✅ Pagamento salvo:', response.data);
    emit('payment-success', response.data);
    
    // Resetar formulário
    formData.value = {
      amount: '',
      channel: 'cash',
      period: 'monthly',
      notes: ''
    };
    uploadedFile.value = '';
    uploadedFileData.value = null;
    errors.value = { amount: '' };
    
  } catch (error) {
    console.error('❌ Erro:', error);
    alert(error.response?.data?.error || 'Erro ao processar pagamento');
  } finally {
    isSubmitting.value = false;
  }
};

// Watch para validar em tempo real
watch(() => formData.value.amount, () => {
  if (formData.value.amount) validateAmount();
});
</script>

<style scoped>
.payment-form {
  width: 100%;
}

/* Vendor Info Card */
.vendor-info-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 24px;
}

.vendor-info-header {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.vendor-info-icon {
  font-size: 32px;
}

.vendor-info-content {
  flex: 1;
}

.vendor-info-title {
  font-size: 11px;
  font-weight: 600;
  color: rgba(255,255,255,0.7);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.vendor-info-name {
  font-size: 16px;
  font-weight: 700;
  color: white;
  margin-bottom: 4px;
}

.vendor-info-details {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: rgba(255,255,255,0.8);
}

.vendor-info-details span {
  display: flex;
  gap: 4px;
}

/* Fields */
.field {
  margin-bottom: 20px;
}

.field-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.label-icon {
  font-size: 14px;
}

.required {
  color: #ef4444;
  margin-left: 4px;
}

.input-wrap {
  position: relative;
}

.input-prefix {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  font-weight: 700;
  color: #6b7280;
  pointer-events: none;
}

.field-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1.5px solid #e5e7eb;
  background: #f9fafb;
  font-size: 14px;
  color: #111827;
  transition: all 0.2s;
  outline: none;
}

.field-input:focus {
  border-color: #3b82f6;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
}

.field-input.input-error {
  border-color: #ef4444;
}

.field-input.has-prefix {
  padding-left: 44px;
}

.field-input.large {
  font-size: 22px;
  font-weight: 700;
  padding: 14px 14px 14px 52px;
  font-family: monospace;
}

textarea.field-input {
  resize: vertical;
  line-height: 1.5;
}

.error-message {
  display: block;
  font-size: 11px;
  color: #ef4444;
  margin-top: 4px;
}

.char-counter {
  text-align: right;
  font-size: 11px;
  color: #9ca3af;
  margin-top: 4px;
}

/* Suggested values */
.suggested-values {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.suggest-btn {
  padding: 4px 12px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s;
}

.suggest-btn:hover {
  background: #e5e7eb;
  border-color: #3b82f6;
  color: #3b82f6;
}

/* Channel grid */
.channel-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.channel-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 8px;
  border-radius: 10px;
  border: 1.5px solid #e5e7eb;
  background: #f9fafb;
  cursor: pointer;
  transition: all 0.2s;
}

.channel-btn:hover {
  border-color: #3b82f6;
  background: #eff6ff;
  transform: translateY(-1px);
}

.channel-btn.active {
  border-color: #3b82f6;
  background: #dbeafe;
  box-shadow: 0 2px 4px rgba(59,130,246,0.2);
}

.channel-icon {
  font-size: 24px;
}

.channel-label {
  font-size: 11px;
  font-weight: 600;
  color: #4b5563;
}

.channel-btn.active .channel-label {
  color: #2563eb;
}

/* Period group */
.period-group {
  display: flex;
  gap: 6px;
}

.period-btn {
  flex: 1;
  padding: 10px;
  border: 1.5px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
}

.period-btn:hover {
  border-color: #3b82f6;
  color: #2563eb;
}

.period-btn.active {
  border-color: #2563eb;
  background: #dbeafe;
  color: #2563eb;
}

/* Divider */
.divider {
  height: 1px;
  background: #e5e7eb;
  margin: 20px 0;
}

/* Upload area */
.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 10px;
  padding: 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background: #f9fafb;
}

.upload-area:hover,
.upload-area.drag {
  border-color: #2563eb;
  background: #eff6ff;
}

.upload-area.has-file {
  border-color: #10b981;
  background: #f0fdf4;
}

.upload-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  background: #e5e7eb;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-icon svg {
  width: 24px;
  height: 24px;
}

.upload-text {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 4px;
}

.upload-text strong {
  color: #2563eb;
}

.upload-hint {
  font-size: 11px;
  color: #9ca3af;
}

/* Payment summary */
.payment-summary {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  margin: 20px 0;
}

.summary-title {
  font-size: 12px;
  font-weight: 700;
  color: #6b7280;
  text-transform: uppercase;
  margin-bottom: 12px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 13px;
  color: #4b5563;
}

.summary-row.total {
  border-top: 1px solid #e5e7eb;
  margin-top: 8px;
  padding-top: 12px;
  font-size: 16px;
  font-weight: 700;
}

.total-value {
  color: #2563eb;
  font-size: 18px;
}

/* Submit button */
.btn-submit {
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(37,99,235,0.3);
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-submit svg {
  width: 20px;
  height: 20px;
}

.spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>