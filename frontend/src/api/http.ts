const BASE = 'http://localhost:3001/api'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

function authHeader(): Record<string, string> {
  const token = localStorage.getItem('sportbooking.token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...(init?.headers ?? {}),
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message
    throw new ApiError(res.status, msg ?? res.statusText)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const get = <T>(path: string) => request<T>(path)
export const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body) })
export const patch = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PATCH', body: JSON.stringify(body) })
export const del = <T = void>(path: string) =>
  request<T>(path, { method: 'DELETE' })

export const http = { get, post, patch, delete: del }