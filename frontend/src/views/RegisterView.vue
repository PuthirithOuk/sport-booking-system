<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const form = reactive({ name: '', email: '', password: '' })
const submitted = ref(false)
const serverError = ref<string | null>(null)
const loading = ref(false)

const errors = computed(() => {
  const e: { name?: string; email?: string; password?: string } = {}
  if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be 2–100 characters'
  if (!form.email.trim()) e.email = 'Email is required'
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address'
  if (!form.password) e.password = 'Password is required'
  else if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
  return e
})

const valid = computed(() => Object.keys(errors.value).length === 0)

async function onSubmit() {
  submitted.value = true
  serverError.value = null
  if (!valid.value) return
  loading.value = true
  try {
    await auth.register(form.name.trim(), form.email.trim(), form.password)
    await auth.login(form.email.trim(), form.password)
    await router.push('/')
  } catch (e) {
    serverError.value = e instanceof Error ? e.message : 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-view">
    <h1>Register</h1>
    <form @submit.prevent="onSubmit" novalidate>
      <div class="field">
        <label for="name">Name</label>
        <input id="name" v-model="form.name" type="text" />
        <p v-if="submitted && errors.name" class="error">{{ errors.name }}</p>
      </div>
      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model="form.email" type="email" />
        <p v-if="submitted && errors.email" class="error">{{ errors.email }}</p>
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input id="password" v-model="form.password" type="password" />
        <p v-if="submitted && errors.password" class="error">{{ errors.password }}</p>
      </div>
      <p v-if="serverError" class="error">{{ serverError }}</p>
      <button type="submit" :disabled="!valid || loading">
        {{ loading ? 'Creating account…' : 'Register' }}
      </button>
    </form>
    <p class="hint">
      Already have an account? <RouterLink to="/login">Login</RouterLink>
    </p>
  </div>
</template>

<style scoped>
.register-view { max-width: 400px; }
.field { margin-bottom: 1rem; }
.field label { display: block; margin-bottom: .25rem; font-weight: 600; }
.field input { width: 100%; padding: .5rem; border: 1px solid #ccc; border-radius: 6px; }
.error { color: #b42318; font-size: .9em; margin: .25rem 0 0; }
button[type='submit'] { padding: .5rem 1.25rem; border-radius: 6px; border: 1px solid #333; background: #333; color: white; cursor: pointer; }
button[type='submit']:disabled { opacity: .5; cursor: not-allowed; }
.hint { margin-top: 1rem; font-size: .9em; color: #555; }
</style>