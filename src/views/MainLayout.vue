<template>
  <div>
    <div style="background: #1f2937; color: white; padding: 1rem;">
      <h1>MercadoFacil</h1>
      <nav>
        <router-link to="/" style="color: white; margin-right: 1rem;">Home</router-link>
        <router-link to="/login" style="color: white;">Sair</router-link>
      </nav>
    </div>
    <div style="padding: 2rem;">
      <router-view />
    </div>
  </div>
</template>

<script setup>
</script>