import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { User } from '@/types'

const TOKEN_KEY = 'sportbooking.token'
const USER_KEY = 'sportbooking.user'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))
  const user = ref<User | null>(readStoredUser())

  const isAuthenticated = computed(() => !!token.value)
  const isStaff = computed(() => user.value?.role === 'STAFF')

  function readStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? (JSON.parse(raw) as User) : null
    } catch {
      return null
    }
  }

  function setToken(t: string | null) {
    token.value = t
    if (t) localStorage.setItem(TOKEN_KEY, t)
    else localStorage.removeItem(TOKEN_KEY)
  }

  function setUser(u: User | null) {
    user.value = u
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u))
    else localStorage.removeItem(USER_KEY)
  }

  async function login(email: string, password: string) {
    const res = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.message ?? 'Login failed')
    }
    const data = await res.json()
    setToken(data.accessToken)
    setUser(data.user)
    return data
  }

  async function register(name: string, email: string, password: string) {
    const res = await fetch('http://localhost:3001/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message
      throw new Error(msg ?? 'Registration failed')
    }
    return await res.json()
  }

  async function logout() {
    setToken(null)
    setUser(null)
  }

  return { token, user, isAuthenticated, isStaff, login, register, logout }
})