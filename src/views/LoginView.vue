<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="7" width="20" height="14" rx="3"/>
            <path d="M16 7V5a2 2 0 00-4 0v2M8 11h8"/>
          </svg>
        </div>
        <h1>Cobrança Digital</h1>
        <p>Faça login para acessar o sistema</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label class="input-label">Email</label>
          <input 
            v-model="form.email"
            type="email"
            class="input-field"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div class="input-group">
          <label class="input-label">Senha</label>
          <input 
            v-model="form.password"
            type="password"
            class="input-field"
            placeholder="********"
            required
          />
        </div>

        <div class="options-row">
          <label class="remember-me">
            <input type="checkbox" v-model="remember">
            <span>Lembrar-me</span>
          </label>
          <a href="#" class="forgot-link">Esqueceu a senha?</a>
        </div>

        <button type="submit" class="btn-login" :disabled="loading">
          {{ loading ? 'Entrando...' : 'Entrar no sistema' }}
        </button>
      </form>

      <div v-if="errorMessage" class="error-alert">
        {{ errorMessage }}
      </div>

      <div class="login-footer">
        <p>Versão 2.4.1 | © 2026 Cobrança Digital</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const form = ref({
  email: '',
  password: ''
});

const loading = ref(false);
const errorMessage = ref('');
const remember = ref(false);

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    await authStore.login(form.value);
    
    if (remember.value) {
      localStorage.setItem('remember_email', form.value.email);
    }
    
    router.push('/kiosk');
  } catch (error) {
    errorMessage.value = error.message || 'Credenciais inválidas';
  } finally {
    loading.value = false;
  }
};

// Carregar email salvo
const savedEmail = localStorage.getItem('remember_email');
if (savedEmail) {
  form.value.email = savedEmail;
  remember.value = true;
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 24px;
  width: 100%;
  max-width: 440px;
  padding: 40px 32px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo-icon {
  width: 56px;
  height: 56px;
  background: #dbeafe;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.logo-icon svg {
  width: 28px;
  height: 28px;
  color: #2563eb;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.login-header p {
  font-size: 14px;
  color: #6b7280;
}

.login-form {
  margin-bottom: 24px;
}

.input-group {
  margin-bottom: 20px;
}

.input-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.input-field {
  width: 100%;
  padding: 12px 16px;
  border: 1.5px solid #000000;
  border-radius: 12px;
  font-size: 14px;
  font-family: inherit;
  transition: all 0.2s;
  background: #000000;
}

.input-field:focus {
  outline: none;
  border-color: #2563eb;
  background: rgb(0, 0, 0);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.options-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #6b7280;
  cursor: pointer;
}

.forgot-link {
  font-size: 13px;
  color: #2563eb;
  text-decoration: none;
}

.btn-login {
  width: 100%;
  padding: 14px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-login:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-login:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-alert {
  padding: 12px 16px;
  background: #fee2e2;
  border-radius: 12px;
  margin-top: 16px;
  font-size: 13px;
  color: #dc2626;
  text-align: center;
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f3f4f6;
  font-size: 12px;
  color: #9ca3af;
}
</style>