import { apiClient } from '../../lib/apiClient.ts'
import { tokenStore } from '../../lib/tokenStore.ts'

export interface TokenPair {
  access: string
  refresh: string
}

export interface Me {
  id: number
  username: string
  /** Name of the user's first group ("admin" | "dispatcher"), or null. */
  role: string | null
  /** Superusers have full access without being in a group. */
  is_superuser: boolean
}

/** POST /api/token/. skipAuth: a 401 here means "wrong password", not "refresh me". */
export function login(username: string, password: string) {
  return apiClient<TokenPair>('/api/token/', {
    method: 'POST',
    body: { username, password },
    skipAuth: true,
  })
}

/**
 * POST /api/logout/ (returns 204). Needs the access token, so no skipAuth.
 * The body is a function so it's read at send time: if the access token had
 * expired, apiClient refreshes (rotating the refresh token) and the retry
 * sends the NEW one instead of the blacklisted one.
 */
export function logout() {
  return apiClient<void>('/api/logout/', {
    method: 'POST',
    body: () => ({ refresh: tokenStore.getRefresh() ?? '' }),
  })
}

/** GET /api/me/ */
export function getMe() {
  return apiClient<Me>('/api/me/')
}