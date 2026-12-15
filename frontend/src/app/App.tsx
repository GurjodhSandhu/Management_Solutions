import { Providers } from './providers'
import TruckPage from '../pages/TruckPage'
import DriverPage from '../pages/DriverPage'
import TripPage from '../pages/TripPage.tsx'
import LoginPage from '../pages/LoginPage.tsx'
import { useAuth } from '../features/auth/useAuth.ts'
import Header from './header.tsx'

function Gate() {
  const { status } = useAuth()

  if (status === 'loading') return <p>Restoring session…</p>
  if (status === 'anonymous') return <LoginPage />

  return (
    <>
        <Header />
      <TruckPage />
      <DriverPage />
      <TripPage />
    </>
  )
}

function App() {
  return (
    <Providers>
      <Gate />
    </Providers>
  )
}

export default App