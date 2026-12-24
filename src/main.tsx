import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import './index.css'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { AuthProvider } from './auth/AuthContext'
import { LibraryProvider } from './library/LibraryContext'

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('#root element not found')

// A deploy replaces the page files an open tab still points at; reload to get the new build.
// At most once per 10 seconds, so a file that stays unreachable ends in ErrorBoundary, not a loop.
window.addEventListener('vite:preloadError', () => {
  const last = Number(sessionStorage.getItem('chunk-reload'))
  if (Date.now() - last < 10_000) return
  sessionStorage.setItem('chunk-reload', String(Date.now()))
  window.location.reload()
})

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <LibraryProvider>
          <App />
        </LibraryProvider>
      </AuthProvider>
    </ErrorBoundary>
    <Analytics />
    <SpeedInsights />
  </StrictMode>,
)
