<script setup lang="ts">
import LoginForm from '@/components/LoginForm.vue'

function onSubmit(payload: { email: string; password: string }) {
  // M3: call the real auth API. For M1, just log.
  console.log('login:', payload.email, payload.password)
}
</script>

<template>
  <div class="login-view">
    <h1>Login</h1>
    <LoginForm @submit="onSubmit" />
  </div>
</template>

<style scoped>
.login-view { max-width: 400px; }
</style>
