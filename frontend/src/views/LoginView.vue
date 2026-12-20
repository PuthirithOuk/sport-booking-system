<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginForm from '@/components/LoginForm.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const serverError = ref<string | null>(null)

async function onSubmit(payload: { email: string; password: string }) {
  serverError.value = null
  try {
    await auth.login(payload.email, payload.password)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.push(redirect)
  } catch (e) {
    serverError.value = e instanceof Error ? e.message : 'Login failed'
  }
}
</script>

<template>
  <div class="login-view">
    <h1>Login</h1>
    <p v-if="serverError" class="error">{{ serverError }}</p>
    <LoginForm @submit="onSubmit" />
    <p class="hint">
      No account? <RouterLink to="/register">Register</RouterLink>
    </p>
  </div>
</template>

<style scoped>
.login-view { max-width: 400px; }
.hint { margin-top: 1rem; font-size: .9em; color: #555; }
.error { color: #b42318; }
</style>