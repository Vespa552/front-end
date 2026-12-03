<script setup>
import AppHeader from '@/components/layout/Header.vue'
import AppFooter from '@/components/layout/Footer.vue'
import Vitimas from '@/pages/comuns/Vitimas.vue'
</script>

<template>
  <div class="app">
    <AppHeader />
    <main class="conteudo">
      <Vitimas />
    </main>
    <AppFooter />
  </div>
</template>

<style>
.app { min-height: 100vh; display: flex; flex-direction: column; }
.conteudo { flex: 1; }
</style>
