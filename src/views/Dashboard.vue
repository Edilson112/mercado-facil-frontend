<template>
  <div>
    <h1>Dashboard</h1>
    <p>Você está logado com sucesso!</p>
    <button @click="logout">Sair</button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const logout = () => {
  router.push('/login');
};
</script>