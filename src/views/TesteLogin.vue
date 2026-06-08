<template>
  <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f3f4f6;">
    <div style="background: white; padding: 40px; border-radius: 24px; text-align: center;">
      <h1>TESTE DE LOGIN</h1>
      <p>Se você está vendo isso, o sidebar NÃO apareceu!</p>
      <button @click="logout">Sair</button>
    </div>
  </div>
</template>

<script setup>
const logout = () => {
  localStorage.clear();
  window.location.href = '/login';
};
</script>