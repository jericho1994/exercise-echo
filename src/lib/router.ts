import { useEffect, useState } from 'react'

export type Route =
  | { name: 'today' }
  | { name: 'week' }
  | { name: 'day'; key: string }
  | { name: 'muscles' }
  | { name: 'library' }
  | { name: 'guide' }
  | { name: 'food' }
  | { name: 'progress' }

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  switch (parts[0]) {
    case 'week':
      return { name: 'week' }
    case 'day':
      return parts[1] ? { name: 'day', key: parts[1] } : { name: 'week' }
    case 'muscles':
      return { name: 'muscles' }
    case 'library':
      return { name: 'library' }
    case 'guide':
      return { name: 'guide' }
    case 'food':
      return { name: 'food' }
    case 'progress':
      return { name: 'progress' }
    default:
      return { name: 'today' }
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash))
  useEffect(() => {
    const h = () => {
      setRoute(parse(location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  return route
}

export const go = (path: string) => {
  location.hash = path
}
