import { useState } from 'react'
import { Outlet } from 'react-router'
import Header from './Header.tsx'
import SidebarContent from './SideBarContent.tsx'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useReturnFocus } from '@/lib/useReturnFocus'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuFocus = useReturnFocus()

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* keyboard users: jump past the sidebar. Only visible while focused. */}
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault() // keep the URL clean; just move focus
          document.getElementById('main')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* desktop: floating sidebar, hidden below md */}
      <div className="hidden w-66 shrink-0 p-4 lg:flex">
        <aside className="flex flex-1 flex-col gap-7 rounded-xl bg-sidebar px-3.5 py-6 text-sidebar-foreground">
          <SidebarContent />
        </aside>
      </div>

      {/* phone: the same content in a slide-out sheet */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className="w-72 gap-7 border-0 bg-sidebar px-3.5 py-6 text-sidebar-foreground"
          onCloseAutoFocus={menuFocus.onCloseAutoFocus}
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Main navigation menu</SheetDescription>
          <SidebarContent onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="shrink-0">
          <Header
            onMenuClick={() => {
              menuFocus.remember()
              setMenuOpen(true)
            }}
          />
        </div>
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 overflow-auto p-4 outline-none sm:p-6 lg:pl-3"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}