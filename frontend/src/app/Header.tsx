import { useState } from 'react'
import { ChevronDown, LogOut, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/useAuth.ts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, logout } = useAuth()
  const [pending, setPending] = useState(false)

  if (!user) return null

  const roleLabel = user.is_superuser ? 'superuser' : (user.role ?? 'no role')
  const initials = user.username.slice(0, 2).toUpperCase()

  async function handleLogout() {
    setPending(true)
    await logout() // never throws; always ends with status 'anonymous'
    // No setPending(false): the gate unmounts this component right after.
  }

  return (
    <header className="flex items-center justify-between px-4 pt-4 pb-2 sm:px-6 sm:pt-6 lg:justify-end lg:px-9">
      {/* shown only while the sidebar is hidden (below 1024px) */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open menu"
        onClick={onMenuClick}
      >
        <Menu />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex cursor-pointer items-center gap-3 rounded-full bg-card py-1.5 pr-3 pl-1.5 shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full bg-accent text-sm font-extrabold text-accent-foreground"
            >
              {initials}
            </span>
            <span className="font-bold">{user.username}</span>
            <span className="hidden rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground sm:inline-block">
              {roleLabel}
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Signed in as {user.username}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={pending}
            onSelect={(event) => {
              event.preventDefault() // keep the menu open so "Signing out…" is visible
              void handleLogout()
            }}
          >
            <LogOut />
            {pending ? 'Signing out…' : 'Log out'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}