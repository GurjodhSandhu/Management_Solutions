import { NavLink } from 'react-router'
import { LayoutDashboard,Route, Truck, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

const SECTIONS = [
  {
    label: 'Operations',
    links: [ { to: '/', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/trips', label: 'Trips', icon: Route }],
  },
  {
    label: 'Fleet',
    links: [
      { to: '/trucks', label: 'Trucks', icon: Truck },
      { to: '/drivers', label: 'Drivers', icon: Users },
    ],
  },
]

export default function NavBar({ onNavigate }: { onNavigate?: () => void }) {  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {SECTIONS.map((section) => (
        <div key={section.label} className="flex flex-col gap-1">
          <p className="px-3.5 pb-1.5 text-xs font-bold tracking-wider text-sidebar-foreground/60 uppercase">
            {section.label}
          </p>
          {section.links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3.5 py-3 text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-sidebar-ring focus-visible:outline-none',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-white/10',
                )
              }
            >
              <Icon className="size-5" />
              {label}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}