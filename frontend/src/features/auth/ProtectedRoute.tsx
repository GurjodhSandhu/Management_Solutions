import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './useAuth.ts'

export default function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <p>Restoring session…</p>

  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}