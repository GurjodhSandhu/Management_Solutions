import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import { login, getMe } from './features/auth/api.ts'
import { tokenStore } from './lib/tokenStore.ts'

login('admin', 'admin')
  .then((t) => { tokenStore.set(t); return getMe() })
  .then(console.log)
  .catch(console.error)