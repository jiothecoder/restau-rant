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
      if (url.includes('auth/callback') || url.includes('access_token') || url.includes('code=')) {
        const urlObj = new URL(url)
        // PKCE flow: exchange code for session
        const code = urlObj.searchParams.get('code')
        if (code && supabase) {
          await supabase.auth.exchangeCodeForSession(code)
        }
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
