import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// React Router keeps the previous scroll position when the route changes.
// Reset to the top on every navigation (unless the URL has a #hash anchor).
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) return
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}
