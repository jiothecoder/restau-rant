import { useState } from 'react'
import { supabase } from '../services/supabase'

export function useUpgrade() {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  async function startUpgrade(plan = 'monthly') {
    setLoading(true)
    setError(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('You must be logged in to upgrade.')

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-checkout-session`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'apikey':        import.meta.env.VITE_SUPABASE_ANON_KEY,
            'Content-Type':  'application/json',
          },
          body: JSON.stringify({
            plan,
            successUrl: `${window.location.origin}/app/dashboard?upgraded=1`,
            cancelUrl:  `${window.location.origin}/app/dashboard`,
          }),
        }
      )
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      window.location.href = data.url
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return { startUpgrade, loading, error }
}
