import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
  const { login } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: LoginFormValues) {
    setServerError(null)
    try {
      await login(values.username, values.password)
      // No navigation needed: status flips to 'authenticated' and the gate
      // in App.tsx swaps this page for the app.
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