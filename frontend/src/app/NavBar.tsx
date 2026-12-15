import { NavLink } from 'react-router'

const LINKS = [
  { to: '/trucks', label: 'Trucks' },
  { to: '/drivers', label: 'Drivers' },
  { to: '/trips', label: 'Trips' },
]

export default function NavBar() {
  return (
    <nav aria-label="Main" style={{ display: 'flex', gap: '1rem', padding: '0.5rem 1rem' }}>
      {LINKS.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          style={({ isActive }) => ({ fontWeight: isActive ? 700 : 400 })}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}