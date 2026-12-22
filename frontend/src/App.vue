<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

async function logout() {
  await auth.logout()
  await router.push('/login')
}
</script>

<template>
  <div class="app-shell">
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink v-if="auth.isAuthenticated && !auth.isStaff" to="/bookings">My Bookings</RouterLink>
      <RouterLink v-if="auth.isStaff" to="/staff">Staff</RouterLink>
      <RouterLink v-if="!auth.isAuthenticated" to="/login">Login</RouterLink>
      <RouterLink v-if="!auth.isAuthenticated" to="/register">Register</RouterLink>
      <button v-if="auth.isAuthenticated" class="logout" @click="logout">
        Logout ({{ auth.user?.name }})
      </button>
    </nav>
    <main><RouterView /></main>
  </div>
</template>

<style>
body { font-family: sans-serif; margin: 0; padding: 20px; }
nav { margin-bottom: 20px; display: flex; gap: 16px; align-items: center; }
nav a { text-decoration: none; color: blue; }
nav a.router-link-active { font-weight: bold; }
.logout { margin-left: auto; padding: .35rem .75rem; border: 1px solid #b42318; background: white; color: #b42318; border-radius: 6px; cursor: pointer; }
</style>