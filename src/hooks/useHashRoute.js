/**
 * Tiny router based on the URL hash. Hash URLs work on any static host
 * (no server setup needed), which makes deployment simple.
 *
 *   #/            -> Learn page, top
 *   #/pipeline    -> Learn page, scrolled to the "pipeline" section
 *   #/quiz        -> Quiz page
 */
import { useEffect, useState } from 'react'

function parse(hash) {
  const path = hash.replace(/^#\/?/, '')
  if (path === 'quiz') return { page: 'quiz', section: null }
  return { page: 'learn', section: path || null }
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parse(location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parse(location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

/**
 * Smoothly scroll to a section. Used by links, so that clicking the same
 * link twice still scrolls (the hash doesn't change, so no event fires).
 */
export function scrollToSection(id) {
  const el = id ? document.getElementById(id) : null
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

/** Click handler for in-page links like <a href="#/pipeline">. */
export function handleSectionLink(event, id) {
  if (location.hash === `#/${id}`) {
    event.preventDefault()
    scrollToSection(id)
  }
}
