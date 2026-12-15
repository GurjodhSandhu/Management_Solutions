import { tokenStore } from './tokenStore.ts'

const BASE_URL = import.meta.env.VITE_BASE_URL ?? 'http://localhost:8000'

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  /** A function is evaluated at send time, so a retry can pick up fresh values. */
  body?: object | (() => object)
  /** No token attached, and no refresh-and-retry on 401 (login, refresh). */
  skipAuth?: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Turns whatever the server sent into one readable sentence.
 * Your backend can answer in three shapes:
 *   1. DRF field errors:        { vin: ["Ensure this field has ..."] }
 *   2. DRF detail errors:       { detail: "Authentication credentials ..." }
 *   3. Your custom handler:     { error: { code, messages | message | detail } }
 */
function extractMessage(status: number, body: unknown): string {
  if (status === 0) {
    return "Can't reach the server. Check your connection and try again."
  }

  if (isRecord(body)) {
    if (typeof body.detail === 'string') return body.detail

    if (isRecord(body.error)) {
      const { messages, message } = body.error
      if (Array.isArray(messages)) return messages.map(String).join(' ')
      if (typeof message === 'string') return message
    }
  }

  if (status === 400) return 'Some fields are invalid.'
  if (status === 401) return 'You are not signed in.'
  if (status === 403) return 'You do not have permission to do that.'
  if (status === 404) return 'That item no longer exists.'
  if (status === 429) return 'Too many requests. Wait a moment and try again.'
  if (status >= 500) return 'The server had a problem. Try again later.'
  return 'The request failed.'
}

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(extractMessage(status, body))
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }

  /**
   * Per-field messages from a 400, e.g. { vin: "Ensure this field has ..." }.
   * Empty object when the error isn't about specific fields.
   */
  get fieldErrors(): Record<string, string> {
    const result: Record<string, string> = {}
    if (this.status !== 400 || !isRecord(this.body)) return result

    // Field errors can sit at the top level (DRF serializer) or under error.detail (your handler).
    const source =
      isRecord(this.body.error) && isRecord(this.body.error.detail)
        ? this.body.error.detail
        : this.body

    for (const [key, value] of Object.entries(source)) {
      if (key === 'detail' || key === 'error') continue
      if (Array.isArray(value)) result[key] = value.map(String).join(' ')
      else if (typeof value === 'string') result[key] = value
    }
    return result
  }
}

// Error bodies aren't always JSON (a proxy 502, a throttle page, an empty 204).
// Read as text first, then try to parse, so a bad body can't crash the error path.
async function readBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

// One raw HTTP call. Never retries and never throws on a bad status,
// only on network failure.
async function send(path: string, options: RequestOptions, token: string | null) {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  const payload = typeof options.body === 'function' ? options.body() : options.body
  if (payload !== undefined) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    })
  } catch {
    // fetch only rejects on network failure (offline, CORS, server down)
    throw new ApiError(0, undefined)
  }
  return { res, body: await readBody(res) }
}

// --- Single-flight refresh ---------------------------------------------
// Any number of callers can ask for a refresh at once; only one request goes
// out and they all wait on it. Required because refresh tokens rotate.
let refreshInFlight: Promise<void> | null = null

export function refreshSession(): Promise<void> {
  if (!refreshInFlight) {
    refreshInFlight = doRefresh().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

async function doRefresh(): Promise<void> {
  const refresh = tokenStore.getRefresh()
  if (!refresh) {
    tokenStore.endSession()
    throw new ApiError(401, undefined)
  }

  const { res, body } = await send(
    '/api/token/refresh/',
    { method: 'POST', body: { refresh }, skipAuth: true },
    null,
  )

  if (!res.ok) {
    // Only end the session if the server REJECTED the token. A network error
    // or a 5xx says nothing about the token, so keep it and let the user retry.
    if (res.status === 400 || res.status === 401) tokenStore.endSession()
    throw new ApiError(res.status, body)
  }

  const tokens = body as { access: string; refresh?: string }
  tokenStore.set({ access: tokens.access, refresh: tokens.refresh })
}

export async function apiClient<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const tokenUsed = options.skipAuth ? null : tokenStore.getAccess()
  let result = await send(path, options, tokenUsed)

  if (result.res.status === 401 && !options.skipAuth) {
    // If the stored token changed while we waited, another request already
    // refreshed. Skip straight to the retry instead of rotating again.
    if (tokenStore.getAccess() === tokenUsed) await refreshSession()
    result = await send(path, options, tokenStore.getAccess()) // retry ONCE
  }

  if (!result.res.ok) throw new ApiError(result.res.status, result.body)

  // 204 No Content has an empty body, so this returns undefined.
  return result.body as T
}