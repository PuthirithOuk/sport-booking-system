<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useCourtsStore } from '@/stores/courts'

const courtsStore = useCourtsStore()
onMounted(() => {
  if (courtsStore.status === 'idle') courtsStore.fetchAll()
})
</script>

<template>
  <div class="app-shell">
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/bookings">My Bookings</RouterLink>
      <RouterLink to="/login">Login</RouterLink>
    </nav>
    <main>
      <RouterView />
    </main>
  </div>
</template>

<style>
body { font-family: sans-serif; margin: 0; padding: 20px; }
nav { margin-bottom: 20px; display: flex; gap: 16px; }
nav a { text-decoration: none; color: blue; }
nav a.router-link-active { font-weight: bold; }
</style>