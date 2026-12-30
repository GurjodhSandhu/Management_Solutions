import { createBrowserRouter } from 'react-router'
import Layout from '@/app/Layout.tsx'
import ProtectedRoute from '@/features/auth/ProtectedRoute.tsx'
import LoginPage from '@/pages/LoginPage.tsx'
import TruckPage from '@/pages/TruckPage.tsx'
import DriverPage from '@/pages/DriverPage.tsx'
import TripPage from '@/pages/TripPage.tsx'
import NotFoundPage from '@/pages/NotFoundPage.tsx'
import PlaygroundPage from '@/pages/PlaygroundPage.tsx'
import TripDetailPage from '../pages/TripDetailPage.tsx'
import DashboardPage from "@/pages/DashboardPage.tsx";
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <DashboardPage/> },
          { path: 'trucks', element: <TruckPage /> },
          { path: 'drivers', element: <DriverPage /> },
          { path: 'trips', element: <TripPage /> },
          { path: 'trips/:id', element: <TripDetailPage /> },


          { path: 'playground', element: <PlaygroundPage /> },

          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])