import { RouterProvider } from 'react-router/dom'
import { Providers } from './providers.tsx'
import { router } from './router.tsx'
import { Toaster } from '@/components/ui/sonner'


export default function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
        <Toaster />
    </Providers>
  )
}