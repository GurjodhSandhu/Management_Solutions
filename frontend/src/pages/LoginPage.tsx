import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Navigate, useLocation } from 'react-router'   // NEW
import { ApiError } from '../lib/apiClient.ts'
import { useAuth } from '../features/auth/useAuth.ts'

const schema = z.object({
  username: z.string().min(1, 'Enter your username'),
  password: z.string().min(1, 'Enter your password'),
})
type LoginFormValues = z.infer<typeof schema>

function messageFor(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 401) return 'Incorrect username or password.'
    if (err.status === 429) return 'Too many attempts. Wait a minute and try again.'
    return err.message // network down, 5xx, etc. already have readable text
  }
  return 'Something went wrong. Try again.'
}

export default function LoginPage() {
  const { login, status } = useAuth()                  // CHANGED: also read status
  const location = useLocation()                       // NEW
  const from = (location.state as { from?: string } | null)?.from ?? '/'   // NEW

  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(schema) })

  // NEW: these go AFTER every hook above, never before.
  if (status === 'loading') return <p>Restoring session…</p>
  if (status === 'authenticated') return <Navigate to={from} replace />

  async function onSubmit(values: LoginFormValues) {
    setServerError(null)
    try {
      await login(values.username, values.password)
      // CHANGED: no navigation call needed. status flips to 'authenticated',
      // this component re-renders, and the <Navigate> above sends the user on.
    } catch (err) {
      setServerError(messageFor(err))
    }
  }

  return (
    <main style={{ maxWidth: 360, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>Fleet Management</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" {...register('username')} />
          {errors.username && <p role="alert">{errors.username.message}</p>}
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register('password')}
          />
          {errors.password && <p role="alert">{errors.password.message}</p>}
        </div>

        {serverError && <p role="alert">{serverError}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}