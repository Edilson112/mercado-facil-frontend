<template>
  <div class="vendor-search">
    <div class="field">
      <label class="field-label">Tipo de Busca</label>
      <div class="toggle-group">
        <button
          v-for="type in searchTypes"
          :key="type.key"
          class="toggle-btn"
          :class="{ active: searchType === type.key }"
          @click="searchType = type.key; resetSearch()"
        >
          {{ type.label }}
        </button>
      </div>
    </div>

    <div class="field">
      <label class="field-label">{{ currentSearchType.label }}</label>
      <div class="search-input-group">
        <div class="input-wrap">
          <input
            v-model="searchQuery"
            class="field-input"
            :placeholder="currentSearchType.placeholder"
            @keyup.enter="executeSearch"
          />
        </div>
        <button 
          class="search-btn" 
          @click="executeSearch"
          :disabled="isSearching"
        >
          <svg v-if="!isSearching" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spinner">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2a10 10 0 1 0 10 10"/>
          </svg>
          {{ isSearching ? 'Buscando...' : 'Buscar' }}
        </button>
      </div>
    </div>

    <!-- Resultado da busca -->
    <transition name="fade">
      <div v-if="vendorFound" class="vendor-found">
        <div class="vendor-avatar-lg">{{ getInitials(vendor.name) }}</div>
        <div class="vendor-details">
          <div class="vendor-name">{{ vendor.name }}</div>
          <div class="vendor-meta">
            NUI: {{ vendor.nui }} | Tel: {{ vendor.phone_number }}
          </div>
          <div class="vendor-balance" v-if="vendor.account">
            Saldo: {{ formatMoney(vendor.account.balance) }}
          </div>
        </div>
        <div class="vendor-check">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <path d="M5 13l4 4L19 7"/>
          </svg>
        </div>
      </div>
    </transition>

    <!-- Mensagem de não encontrado -->
    <transition name="fade">
      <div v-if="notFound && !vendorFound && searchQuery.length >= 3" class="not-found">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v4M12 16h.01"/>
        </svg>
        <div>
          <strong>Vendedor não encontrado</strong>
          <p>Verifique o {{ currentSearchType.label.toLowerCase() }} e tente novamente</p>
        </div>
      </div>
    </transition>

    <!-- Mensagem de erro -->
    <transition name="fade">
      <div v-if="errorMessage" class="error-message">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v4M12 16h.01"/>
        </svg>
        <div>
          <strong>Erro na busca</strong>
          <p>{{ errorMessage }}</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import api from '../services/api';

const emit = defineEmits(['vendor-found', 'vendor-cleared']);

const searchType = ref('nui');
const searchQuery = ref('');
const vendorFound = ref(false);
const notFound = ref(false);
const isSearching = ref(false);
const errorMessage = ref('');
const vendor = ref({});

const searchTypes = [
  { key: 'nui', label: 'NUI', placeholder: 'Ex: MZ-00184' },
  { key: 'phone', label: 'Telefone', placeholder: 'Ex: 84 123 4567' },
  { key: 'name', label: 'Nome', placeholder: 'Ex: João Silva' },
];

const currentSearchType = computed(() => searchTypes.find(t => t.key === searchType.value));

const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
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

const executeSearch = async () => {
  if (!searchQuery.value || searchQuery.value.length < 2) {
    errorMessage.value = 'Digite pelo menos 2 caracteres para buscar';
    setTimeout(() => { errorMessage.value = ''; }, 3000);
    return;
  }
  
  isSearching.value = true;
  vendorFound.value = false;
  notFound.value = false;
  errorMessage.value = '';
  
  try {
    let response;
    
    // Buscar baseado no tipo de busca
    switch (searchType.value) {
      case 'nui':
        response = await api.get(`/vendors/nui/${searchQuery.value}`);
        break;
      case 'phone':
        response = await api.get(`/vendors/phone/${searchQuery.value}`);
        break;
      case 'name':
        response = await api.get(`/vendors/search?name=${searchQuery.value}`);
        break;
    }
    
    if (response.data) {
      vendor.value = response.data;
      vendorFound.value = true;
      emit('vendor-found', response.data);
    } else {
      vendorFound.value = false;
      notFound.value = true;
      emit('vendor-cleared');
    }
  } catch (error) {
    console.error('Erro na busca:', error);
    
    if (error.response?.status === 404) {
      notFound.value = true;
      emit('vendor-cleared');
    } else {
      errorMessage.value = error.response?.data?.message || 'Erro ao conectar com o servidor';
      setTimeout(() => { errorMessage.value = ''; }, 5000);
    }
  } finally {
    isSearching.value = false;
  }
};

const resetSearch = () => {
  searchQuery.value = '';
  vendorFound.value = false;
  notFound.value = false;
  errorMessage.value = '';
  emit('vendor-cleared');
};
</script>

<style scoped>
.vendor-search {
  margin-bottom: 20px;
}

.field {
  margin-bottom: 18px;
}

.field-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  letter-spacing: .04em;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.toggle-group {
  display: flex;
  gap: 6px;
  background: #f3f4f6;
  padding: 4px;
  border-radius: 10px;
}

.toggle-btn {
  flex: 1;
  padding: 8px 6px;
  border: none;
  border-radius: 7px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all .2s;
  background: transparent;
  color: #6b7280;
}

.toggle-btn.active {
  background: #fff;
  color: #2563eb;
  box-shadow: 0 1px 3px rgba(0,0,0,.08);
}

.search-input-group {
  display: flex;
  gap: 10px;
}

.input-wrap {
  flex: 1;
  position: relative;
}

.field-input {
  width: 100%;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1.5px solid #e5e7eb;
  background: #f9fafb;
  font-family: 'DM Sans', sans-serif;
  font-size: 14px;
  color: #111827;
  transition: all .2s;
  outline: none;
}

.field-input:focus {
  border-color: #2563eb;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(37,99,235,.1);
}

.search-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all .2s;
  white-space: nowrap;
}

.search-btn:hover:not(:disabled) {
  background: #1d4ed8;
  transform: translateY(-1px);
}

.search-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.search-btn svg {
  width: 16px;
  height: 16px;
}

.spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.vendor-found {
  background: #f0fdf4;
  border: 1.5px solid #86efac;
  border-radius: 12px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}

.vendor-avatar-lg {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #34d399, #059669);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}

.vendor-details {
  flex: 1;
}

.vendor-name {
  font-size: 14px;
  font-weight: 700;
  color: #15803d;
}

.vendor-meta {
  font-size: 12px;
  color: #16a34a;
  margin-top: 2px;
}

.vendor-balance {
  font-size: 13px;
  color: #2563eb;
  font-weight: 600;
  margin-top: 4px;
}

.vendor-check {
  width: 22px;
  height: 22px;
  background: #16a34a;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vendor-check svg {
  width: 12px;
  height: 12px;
  color: #fff;
  stroke: #fff;
}

.not-found {
  background: #fef3c7;
  border: 1.5px solid #fde68a;
  border-radius: 12px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}

.not-found svg {
  width: 24px;
  height: 24px;
  color: #d97706;
  flex-shrink: 0;
}

.not-found strong {
  color: #92400e;
  font-size: 14px;
}

.not-found p {
  color: #b45309;
  font-size: 12px;
  margin-top: 2px;
}

.error-message {
  background: #fee2e2;
  border: 1.5px solid #fecaca;
  border-radius: 12px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}

.error-message svg {
  width: 24px;
  height: 24px;
  color: #dc2626;
  flex-shrink: 0;
}

.error-message strong {
  color: #991b1b;
  font-size: 14px;
}

.error-message p {
  color: #dc2626;
  font-size: 12px;
  margin-top: 2px;
}

.fade-enter-active,
.fade-leave-active {
  transition: all .3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>