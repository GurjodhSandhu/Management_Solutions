import { createBrowserRouter, Navigate } from 'react-router'
import Layout from './Layout.tsx'
import ProtectedRoute from '../features/auth/ProtectedRoute.tsx'
import LoginPage from '../pages/LoginPage.tsx'
import TruckPage from '../pages/TruckPage.tsx'
import DriverPage from '../pages/DriverPage.tsx'
import TripPage from '../pages/TripPage.tsx'
import NotFoundPage from '../pages/NotFoundPage.tsx'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Navigate to="/trucks" replace /> },
          { path: 'trucks', element: <TruckPage /> },
          { path: 'drivers', element: <DriverPage /> },
          { path: 'trips', element: <TripPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])