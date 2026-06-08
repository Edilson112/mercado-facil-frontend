<!-- layouts/MainLayout.vue -->
<template>
  <div class="main-layout">
    <Sidebar />
    <div class="main-content">
      <Topbar />
      <div class="page-content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import Sidebar from '../components/Sidebar.vue';   // ajuste o caminho se necessário
import Topbar from '../components/Topbar.vue';     // ajuste o caminho se necessário
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px 28px;
}
</style>