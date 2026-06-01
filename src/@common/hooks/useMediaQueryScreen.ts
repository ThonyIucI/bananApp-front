import { useEffect, useState } from 'react'

/**
 * SSR-safe media query hook. Starts `false` on the server / first render and
 * resolves to the real value after mount, then stays in sync with viewport changes.
 */
export const useMediaQueryScreen = (query = '(min-width: 576px)') => {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const update = () => setMatches(mediaQuery.matches)

    update()
    mediaQuery.addEventListener('change', update)

    return () => mediaQuery.removeEventListener('change', update)
  }, [query])

  return matches
}
