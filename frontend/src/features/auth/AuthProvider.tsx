import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { refreshSession } from '../../lib/apiClient.ts'
import { tokenStore } from '../../lib/tokenStore.ts'
import { getMe, login as loginRequest, logout as logoutRequest, type Me } from './api.ts'
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext.ts'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<Me | null>(null)
  // No refresh token means we already know the answer: anonymous.
  const [status, setStatus] = useState<AuthStatus>(() =>
    tokenStore.getRefresh() ? 'loading' : 'anonymous',
  )

  // 1. Startup: turn a saved refresh token into a session.
  useEffect(() => {
    if (!tokenStore.getRefresh()) return
    let cancelled = false

    async function restore() {
      try {
        await refreshSession()
        const me = await getMe()
        if (cancelled) return
        setUser(me)
        setStatus('authenticated')
      } catch {
        if (cancelled) return
        setUser(null)
        setStatus('anonymous')
      }
    }
    void restore()

    return () => {
      cancelled = true
    }
  }, [])

  // 2. apiClient says the session died (refresh rejected): drop to anonymous.
  useEffect(() => {
    const unsubscribe = tokenStore.onSessionEnded(() => {
      setUser(null)
      setStatus('anonymous')
      queryClient.clear()
    })
    return () => {
      unsubscribe()
    }
  }, [queryClient])

  const login = useCallback(async (username: string, password: string) => {
    const tokens = await loginRequest(username, password)
    tokenStore.set(tokens)
    try {
      const me = await getMe()
      setUser(me)
      setStatus('authenticated')
    } catch (err) {
      tokenStore.clear() // don't keep tokens for a session we couldn't confirm
      throw err
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      /* server unreachable or token already dead: log out locally anyway */
    }
    tokenStore.clear()
    setUser(null)
    setStatus('anonymous')
    queryClient.clear() // next user must not see this user's cached data
  }, [queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, logout }),
    [user, status, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}