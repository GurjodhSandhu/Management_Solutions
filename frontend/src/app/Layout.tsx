import { Outlet } from 'react-router'
import Header from './Header.tsx'
import NavBar from './NavBar.tsx'

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* fixed-width sidebar */}
      <aside className="flex w-56 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
        <div className="px-4 py-4 font-heading text-base font-semibold">
          Fleet Manager
        </div>
        <NavBar />

      </aside>

      {/* everything to the right of the sidebar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-border bg-card">
          <Header />
        </div>
        <main className="flex-1 overflow-auto bg-background p-6">

            <Outlet />
        </main>
      </div>
    </div>
  )
}