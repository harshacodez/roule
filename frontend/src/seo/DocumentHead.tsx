import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { FRONTEND_URL } from '@/constants'
import { getSeoForPath } from './routeSeo'

const DEFAULT_OG_IMAGE = 'https://roule.io/monopoly.webp'
const OG_IMAGE_WIDTH = '1200'
const OG_IMAGE_HEIGHT = '630'

function ensureMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  const sel = attr === 'property' ? `meta[property="${name}"]` : `meta[name="${name}"]`
  let el = document.querySelector(sel) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  if (el.getAttribute('content') !== content) {
    el.setAttribute('content', content)
  }
}

function setMeta(key: string, value: string, attr: 'name' | 'property' = 'name') {
  if (!value) return
  ensureMeta(key, value, attr)
}

/** Always prefer HTTPS canonicals in production (Search Console / social). */
function canonicalOrigin(): string {
  if (typeof window === 'undefined') return ''
  const trimmed = FRONTEND_URL?.replace(/\/$/, '')
  if (import.meta.env.PROD && trimmed) {
    try {
      return new URL(trimmed).origin
    } catch {
      /* invalid VITE_FRONTEND_URL — fall back */
    }
  }
  if (import.meta.env.PROD && window.location.protocol === 'http:') {
    return `https://${window.location.host}`
  }
  return window.location.origin
}

export function DocumentHead() {
  const location = useLocation()
  const prevPath = useRef<string>('')

  useEffect(() => {
    const pathname = location.pathname
    if (prevPath.current === pathname) return
    prevPath.current = pathname

    const seo = getSeoForPath(pathname)
    document.title = seo.title

    const origin = canonicalOrigin()
    const canonicalHref = `${origin}${pathname}`
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    if (canonical.href !== canonicalHref) canonical.href = canonicalHref

    setMeta('description', seo.description)
    setMeta('keywords', seo.keywords)
    setMeta('og:title', seo.title, 'property')
    setMeta('og:description', seo.description, 'property')
    setMeta('og:url', `${origin}${pathname}`, 'property')
    setMeta('og:image', DEFAULT_OG_IMAGE, 'property')
    setMeta('og:image:width', OG_IMAGE_WIDTH, 'property')
    setMeta('og:image:height', OG_IMAGE_HEIGHT, 'property')
    setMeta('twitter:title', seo.title)
    setMeta('twitter:description', seo.description)
    setMeta('twitter:image', DEFAULT_OG_IMAGE)
  }, [location.pathname])

  return null
}
