import { useState } from 'react'
import { useAuth } from '../features/auth/useAuth.ts'

export default function Header() {
  const { user, logout } = useAuth()
  const [pending, setPending] = useState(false)

  if (!user) return null

  const roleLabel = user.is_superuser ? 'superuser' : (user.role ?? 'no role')

  async function handleLogout() {
    setPending(true)
    await logout() // never throws; always ends with status 'anonymous'
    // No setPending(false): the gate unmounts this component right after.
  }

  return (
    <header
      style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 1rem' }}
    >
      <strong>Fleet Management</strong>
      <div>
        {user.username} ({roleLabel}){' '}
        <button onClick={() => void handleLogout()} disabled={pending}>
          {pending ? 'Signing out…' : 'Log out'}
        </button>
      </div>
    </header>
  )
}