import { API_BASE_URL, USE_MOCKS } from '../config'
import type { Session } from './types'

export class AuthError extends Error {}

export async function login(email: string, password: string): Promise<Session> {
  if (USE_MOCKS) {
    const { mockLogin } = await import('../mocks/auth')
    return mockLogin(email, password)
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new AuthError('Unable to reach the server. Check your connection and try again.')
  }
  if (response.status === 400 || response.status === 401) {
    throw new AuthError('Invalid email or password')
  }
  if (!response.ok) {
    throw new AuthError('Login failed. Please try again.')
  }
  return response.json()
}
