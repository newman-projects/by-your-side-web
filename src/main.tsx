import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import { initMotion } from './lib/motion'
import App from './App.tsx'

// If Supabase doesn't accept our /auth/callback redirect, it sends the user to the
// site's root URL instead, with the Google login tokens (or an error) in the
// URL. Send those to the callback page so the login still finishes.
{
  const { pathname, hash, search } = window.location
  const hasAuthResult = /(^|[#&?])(access_token|error_description)=/.test(hash + search)
  if (hasAuthResult && pathname !== '/auth/callback') {
    window.history.replaceState(null, '', `/auth/callback${search}${hash}`)
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
})

initMotion()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
