import { Outlet } from 'react-router'
import Header from './Header.tsx'
import NavBar from './NavBar.tsx'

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