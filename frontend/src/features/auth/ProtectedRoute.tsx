import { Navigate, Outlet, useLocation } from 'react-router'
import { LoaderCircle } from 'lucide-react'
import { useAuth } from './useAuth.ts'

export default function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          Restoring session…
        </p>
      </div>
    )
  }

  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}