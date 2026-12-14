<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

const emit = defineEmits<{
  (e: 'submit', payload: { email: string; password: string }): void
}>()

const form = reactive({ email: '', password: '' })
const submitted = ref(false)

const errors = computed(() => {
  const e: { email?: string; password?: string } = {}
  if (!form.email.trim()) e.email = 'Email is required'
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address'
  if (!form.password) e.password = 'Password is required'
  else if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
  return e
})

const valid = computed(() => Object.keys(errors.value).length === 0)

function onSubmit() {
  submitted.value = true
  if (!valid.value) return
  emit('submit', { email: form.email.trim(), password: form.password })
}
</script>

<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label for="email">Email</label>
      <input id="email" v-model="form.email" type="email" placeholder="you@example.com" />
      <p v-if="submitted && errors.email" class="error">{{ errors.email }}</p>
    </div>

    <div class="field">
      <label for="password">Password</label>
      <input id="password" v-model="form.password" type="password" />
      <p v-if="submitted && errors.password" class="error">{{ errors.password }}</p>
    </div>

    <button type="submit" :disabled="!valid">Login</button>
  </form>
</template>

<style scoped>
.field { margin-bottom: 1rem; }
.field label { display: block; margin-bottom: .25rem; font-weight: 600; }
.field input { width: 100%; padding: .5rem; border: 1px solid #ccc; border-radius: 6px; }
.error { color: #b42318; font-size: .9em; margin: .25rem 0 0; }
button[type='submit'] {
  padding: .5rem 1.25rem;
  border-radius: 6px;
  border: 1px solid #333;
  background: #333;
  color: white;
  cursor: pointer;
}
button[type='submit']:disabled { opacity: .5; cursor: not-allowed; }
</style>