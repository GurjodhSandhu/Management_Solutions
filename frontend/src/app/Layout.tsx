import { useState } from 'react'
import { Outlet } from 'react-router'
import Header from './Header.tsx'
import SidebarContent from './SidebarContent.tsx'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* desktop: floating sidebar, hidden below md */}
      <div className="hidden w-66 shrink-0 p-4 md:flex">
        <aside className="flex flex-1 flex-col gap-7 rounded-xl bg-sidebar px-3.5 py-6 text-sidebar-foreground">
          <SidebarContent />
        </aside>
      </div>

      {/* phone: the same content in a slide-out sheet */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className="w-72 gap-7 border-0 bg-sidebar px-3.5 py-6 text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Main navigation menu</SheetDescription>
          <SidebarContent onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="shrink-0">
          <Header onMenuClick={() => setMenuOpen(true)} />
        </div>
        <main className="flex-1 overflow-auto p-4 md:p-6 md:pl-3">
          <Outlet />
        </main>
      </div>
    </div>
  )
}