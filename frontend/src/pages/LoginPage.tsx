import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Navigate, useLocation } from 'react-router'
import { CircleAlert, Truck } from 'lucide-react'
import { ApiError } from '../lib/apiClient.ts'
import { useAuth } from '../features/auth/useAuth.ts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePageTitle } from '@/lib/usePageTitle'
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

const schema = z.object({                                   // unchanged
  username: z.string().min(1, 'Enter your username'),
  password: z.string().min(1, 'Enter your password'),
})
type LoginFormValues = z.infer<typeof schema>

function messageFor(err: unknown): string {                 // unchanged
  if (err instanceof ApiError) {
    if (err.status === 401) return 'Incorrect username or password.'
    if (err.status === 429) return 'Too many attempts. Wait a minute and try again.'
    return err.message
  }
  return 'Something went wrong. Try again.'
}

export default function LoginPage() {
  usePageTitle('Sign in')
  const { login, status } = useAuth()                       // unchanged
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [serverError, setServerError] = useState<string | null>(null)
  const [demoPending, setDemoPending] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(schema) })

  if (status === 'loading') {
    return (
      <p role="status" className="p-8 text-center text-sm text-muted-foreground">
        Restoring session…
      </p>
    )
  }
  if (status === 'authenticated') return <Navigate to={from} replace />

  async function onSubmit(values: LoginFormValues) {        // unchanged
    setServerError(null)
    try {
      await login(values.username, values.password)
    } catch (err) {
      setServerError(messageFor(err))
    }
  }
  async function handleDemo() {
  if (!DEMO_PASSWORD) return
  setServerError(null)
  setDemoPending(true)
  try {
    await login('demo', DEMO_PASSWORD)
  } catch (err) {
    setServerError(messageFor(err))
  } finally {
    setDemoPending(false)
  }
}

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="justify-items-center gap-3 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Truck className="size-5" />
          </div>
          <h1 className="text-2xl">Fleet Manager</h1>
          <CardDescription>Sign in to manage trips, trucks and drivers.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                autoComplete="username"
                aria-invalid={!!errors.username}
                aria-describedby={errors.username ? 'username-error' : undefined}
                {...register('username')}
              />
              {errors.username && (
                <p id="username-error" role="alert" className="text-xs text-destructive">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                {...register('password')}
              />
              {errors.password && (
                <p id="password-error" role="alert" className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                <p>{serverError}</p>
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || demoPending}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          {DEMO_PASSWORD && (
  <div className="mt-5 flex flex-col gap-3">
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={isSubmitting || demoPending}
      onClick={handleDemo}
    >
      {demoPending ? 'Opening demo…' : 'Try the demo'}
    </Button>
    <p className="text-center text-xs text-muted-foreground">
      Sample data only. No account needed.
    </p>
  </div>
)}
        </CardContent>
      </Card>
    </main>
  )
}