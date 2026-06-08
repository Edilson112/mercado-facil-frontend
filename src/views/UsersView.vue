<template>
  <div class="users-container">
    <div class="page-header">
      <h1>Gestão de Utilizadores</h1>
      <span class="badge">● Online</span>
      <button class="btn-primary" @click="openModal()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M5 12h14"/>
        </svg>
        Novo Utilizador
      </button>
    </div>

    <!-- Cards de estatísticas -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <div class="stat-value">{{ users.length }}</div>
          <div class="stat-label">Total Utilizadores</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">👨‍💼</div>
        <div class="stat-info">
          <div class="stat-value">{{ adminsCount }}</div>
          <div class="stat-label">Administradores</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">👤</div>
        <div class="stat-info">
          <div class="stat-value">{{ agentsCount }}</div>
          <div class="stat-label">Agentes</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🟢</div>
        <div class="stat-info">
          <div class="stat-value">{{ activeCount }}</div>
          <div class="stat-label">Ativos</div>
        </div>
      </div>
    </div>

    <!-- Tabela de utilizadores -->
    <div class="card">
      <div class="table-header">
        <h3>📋 Lista de Utilizadores</h3>
        <div class="search-box">
          <input 
            type="text" 
            v-model="search" 
            placeholder="Buscar por nome ou email..."
            class="search-input"
          />
        </div>
      </div>
      <div class="table-wrapper">
        <table class="users-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Email</th>
              <th>Username</th>
              <th>Contacto</th>
              <th>Tipo</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in filteredUsers" :key="user.id">
              <td>{{ user.id }}</td>
              <td class="user-name">{{ user.name }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.username || '-' }}</td>
              <td>{{ user.contact || '-' }}</td>
              <td>
                <span class="type-badge" :class="user.type">
                  {{ user.type === 'admin' ? 'Administrador' : 'Agente' }}
                </span>
              </td>
              <td>
                <span class="status-badge" :class="user.deleted_at ? 'inactive' : 'active'">
                  {{ user.deleted_at ? 'Inativo' : 'Ativo' }}
                </span>
              </td>
              <td class="actions">
                <button class="btn-icon" @click="editUser(user)" title="Editar">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 3l4 4-7 7H10v-4l7-7z"/>
                    <path d="M4 20h16"/>
                  </svg>
                </button>
                <button class="btn-icon danger" @click="deleteUser(user)" title="Desativar">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 5H4l2 15h12l2-15zM9 10v6M15 10v6"/>
                  </svg>
                </button>
              </td>
            </tr>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="8" class="empty-row">Nenhum utilizador encontrado</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal de Criar/Editar Utilizador -->
    <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ isEditing ? 'Editar Utilizador' : 'Novo Utilizador' }}</h3>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <form @submit.prevent="saveUser" class="modal-form">
          <div class="form-row">
            <div class="form-group">
              <label>Nome completo *</label>
              <input type="text" v-model="form.name" required class="form-input" />
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input type="email" v-model="form.email" required class="form-input" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Username</label>
              <input type="text" v-model="form.username" class="form-input" />
            </div>
            <div class="form-group">
              <label>Contacto</label>
              <input type="text" v-model="form.contact" class="form-input" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Senha *</label>
              <input :type="showPassword ? 'text' : 'password'" v-model="form.password" class="form-input" />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                {{ showPassword ? '🙈' : '👁️' }}
              </button>
            </div>
            <div class="form-group">
              <label>Tipo *</label>
              <select v-model="form.type" class="form-input">
                <option value="admin">Administrador</option>
                <option value="agent">Agente</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-cancel" @click="closeModal">Cancelar</button>
            <button type="submit" class="btn-save" :disabled="saving">
              {{ saving ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../services/api';

const users = ref([]);
const loading = ref(false);
const saving = ref(false);
const search = ref('');
const modalOpen = ref(false);
const isEditing = ref(false);
const showPassword = ref(false);

const form = ref({
  id: null,
  name: '',
  email: '',
  username: '',
  contact: '',
  password: '',
  type: 'agent'
});

const adminsCount = computed(() => users.value.filter(u => u.type === 'admin').length);
const agentsCount = computed(() => users.value.filter(u => u.type === 'agent').length);
const activeCount = computed(() => users.value.filter(u => !u.deleted_at).length);

const filteredUsers = computed(() => {
  if (!search.value) return users.value;
  const term = search.value.toLowerCase();
  return users.value.filter(u => 
    u.name.toLowerCase().includes(term) || 
    u.email.toLowerCase().includes(term)
  );
});

const loadUsers = async () => {
  loading.value = true;
  try {
    const response = await api.get('/users');
    users.value = response.data.data || response.data || [];
  } catch (error) {
    console.error('Erro ao carregar utilizadores:', error);
  } finally {
    loading.value = false;
  }
};

const openModal = (user = null) => {
  if (user) {
    isEditing.value = true;
    form.value = {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username || '',
      contact: user.contact || '',
      password: '',
      type: user.type
    };
  } else {
    isEditing.value = false;
    form.value = {
      id: null,
      name: '',
      email: '',
      username: '',
      contact: '',
      password: '',
      type: 'agent'
    };
  }
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
  showPassword.value = false;
};

const saveUser = async () => {
  saving.value = true;
  try {
    if (isEditing.value) {
      await api.put(`/users/${form.value.id}`, form.value);
    } else {
      await api.post('/users', form.value);
    }
    await loadUsers();
    closeModal();
  } catch (error) {
    console.error('Erro ao salvar utilizador:', error);
    alert(error.response?.data?.message || 'Erro ao salvar');
  } finally {
    saving.value = false;
  }
};

const editUser = (user) => {
  openModal(user);
};

const deleteUser = async (user) => {
  if (confirm(`Deseja desativar o utilizador ${user.name}?`)) {
    try {
      await api.delete(`/users/${user.id}`);
      await loadUsers();
    } catch (error) {
      console.error('Erro ao desativar utilizador:', error);
      alert('Erro ao desativar');
    }
  }
};

onMounted(() => {
  loadUsers();
});
</script>

<style scoped>
/* Mantenha os estilos que você já tinha */
.users-container {
  width: 100%;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin-right: auto;
}

.badge {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
  background: #dcfce7;
  color: #15803d;
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:hover {
  background: #1d4ed8;
}

.btn-primary svg {
  width: 18px;
  height: 18px;
}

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

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
}

.card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f3f4f6;
}

.table-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.search-input {
  padding: 8px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 13px;
  width: 250px;
}

.table-wrapper {
  overflow-x: auto;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th {
  padding: 12px 16px;
  background: #f9fafb;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-align: left;
}

.users-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
}

.user-name {
  font-weight: 600;
  color: #111827;
}

.type-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.type-badge.admin {
  background: #dbeafe;
  color: #1d4ed8;
}

.type-badge.agent {
  background: #dcfce7;
  color: #15803d;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.status-badge.active {
  background: #dcfce7;
  color: #15803d;
}

.status-badge.inactive {
  background: #fee2e2;
  color: #dc2626;
}

.actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.btn-icon svg {
  width: 18px;
  height: 18px;
  color: #6b7280;
}

.btn-icon:hover svg {
  color: #2563eb;
}

.btn-icon.danger:hover svg {
  color: #dc2626;
}

.empty-row {
  text-align: center;
  padding: 40px !important;
  color: #9ca3af;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 20px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f3f4f6;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: #9ca3af;
}

.modal-form {
  padding: 24px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: relative;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.form-input {
  padding: 10px 14px;
  border: 1.5px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 36px;
  background: none;
  border: none;
  cursor: pointer;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
}

.btn-cancel {
  padding: 10px 20px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  cursor: pointer;
}

.btn-save {
  padding: 10px 24px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.btn-save:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>