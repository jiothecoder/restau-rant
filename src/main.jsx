import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { supabase } from './services/supabase'
import './styles/global.css'

// ── Capacitor deep link handler ───────────────────────────────────────────────
// When Supabase redirects back to restaurant://auth/callback?code=... on native,
// Capacitor fires the appUrlOpen event. We hand the URL to Supabase so it can
// exchange the code for a session automatically.
async function setupDeepLinkHandler() {
  try {
    const { App: CapApp } = await import('@capacitor/app')
    CapApp.addListener('appUrlOpen', async ({ url }) => {
      try {
        const u = new URL(url)
        // PKCE: swap the one-time code for a session (the code verifier lives in this app's storage)
        const code = u.searchParams.get('code')
        if (code && supabase) {
          await supabase.auth.exchangeCodeForSession(code).catch(() => {})
        }
        // /auth/confirm carries its own token in the query string: open it as-is
        if (u.pathname.startsWith('/auth/confirm')) {
          window.location.assign(u.pathname + u.search)
          return
        }
        // Show the same page inside the app (without the spent code)
        if (u.pathname.startsWith('/auth') && window.location.pathname !== u.pathname) {
          window.location.assign(u.pathname)
        } else if (u.pathname.startsWith('/auth')) {
          window.location.reload()
        }
      } catch {
        // ignore malformed URLs
      }
    })
  } catch {
    // Not running in Capacitor (web) — listener not needed
  }
}

setupDeepLinkHandler()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
