import { Outlet } from 'react-router'
import Header from '@/app/Header.tsx'
import NavBar from '@/app/NavBar.tsx'

export default function Layout() {
  return (
    <>
      <Header />
      <NavBar />
        <main style={{ padding: '1rem' }}>
            <Outlet />
      </main>
    </>
  )
}