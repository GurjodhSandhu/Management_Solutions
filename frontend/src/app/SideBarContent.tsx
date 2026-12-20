import { Truck } from 'lucide-react'
import NavBar from './NavBar.tsx'

export default function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex items-center gap-2.5 px-2">
        <div className="flex size-9 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
          <Truck className="size-5" />
        </div>
        <span className="text-lg font-extrabold tracking-tight text-white">Fleet Manager</span>
      </div>
      <NavBar onNavigate={onNavigate} />
    </>
  )
}