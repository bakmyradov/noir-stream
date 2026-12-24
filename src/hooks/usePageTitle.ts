import { useEffect } from 'react'

/** Names the browser tab after the page; plain "Noir" while there is no title yet. */
export function usePageTitle(title: string | undefined) {
  useEffect(() => {
    document.title = title ? `${title} | Noir` : 'Noir'
    return () => {
      document.title = 'Noir'
    }
  }, [title])
}
