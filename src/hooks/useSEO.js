import { useEffect } from 'react'

function setMeta(attr, key, value) {
  if (!value) return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

function setCanonical() {
  let el = document.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', `https://restau-rant.com${window.location.pathname.replace(/\/$/, '') || '/'}`)
}

export function useSEO({ title, description, image } = {}) {
  useEffect(() => {
    setCanonical()
    if (title) {
      document.title = title
      setMeta('property', 'og:title', title)
      setMeta('name', 'twitter:title', title)
    }

    if (description) {
      setMeta('name',     'description',         description)
      setMeta('property', 'og:description',      description)
      setMeta('name',     'twitter:description', description)
    }

    if (image) {
      setMeta('property', 'og:image',       image)
      setMeta('name',     'twitter:image',  image)
    }
  }, [title, description, image])
}
