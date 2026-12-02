import { Providers } from './providers'
import TruckPage from '../pages/TruckPage'
import DriverPage from '../pages/DriverPage'
import TripPage from "../pages/TripPage.tsx";

function App() {
  return (
    <Providers>
        
      <TruckPage />
        <DriverPage />
        <TripPage />
    </Providers>
  )
}

export default App