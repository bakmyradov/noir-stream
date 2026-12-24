import { useCallback, useEffect, useRef, useState } from 'react'
import { SOURCES } from '../sources'
import type { Source } from '../types'

const LOAD_TIMEOUT_MS = 12_000

interface UseEmbedFallbackResult {
  source: Source
  remaining: number
  total: number
  onIframeLoad: () => void
  onIframeError: () => void
  reset: () => void
}

// Tracks whether the current iframe loaded; if its host is unreachable, it doesn't
// fire `load` within LOAD_TIMEOUT_MS, or it errors, we rotate to the next source automatically.
// `embedKey` should change whenever the underlying media (movie id, episode)
// changes so we restart the watchdog and the tried-source set. `enabled`
// should be true only while the iframe is rendered; otherwise the watchdog
// would fire on the details page before the user presses Play.
//
// Note: cross-origin iframes don't reliably emit `error`, so the host check and
// the timeout are the real fallback paths — `onIframeError` is best-effort only. A player
// that loads but shows its own error page can't be detected from here.
export function useEmbedFallback(
  active: string,
  setActive: (id: string) => void,
  embedKey: string,
  enabled: boolean,
): UseEmbedFallbackResult {
  const [tried, setTried] = useState<Set<string>>(() => new Set([active]))
  const [lastKey, setLastKey] = useState(embedKey)
  const source = SOURCES.find((s) => s.id === active) ?? SOURCES[0]!
  const timerRef = useRef<number | null>(null)
  const loadedRef = useRef(false)

  // When the underlying media changes, drop the tried-source memory so each
  // title gets a fresh fallback chain. Resetting state during render (rather
  // than in an effect) avoids a cascading re-render.
  if (lastKey !== embedKey) {
    setLastKey(embedKey)
    setTried(new Set([active]))
  }

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  const advance = useCallback(() => {
    if (loadedRef.current) return
    setTried((prev) => {
      const next = SOURCES.find((s) => !prev.has(s.id) && s.id !== active)
      if (!next) return prev
      setActive(next.id)
      return new Set(prev).add(next.id)
    })
  }, [active, setActive])

  useEffect(() => {
    loadedRef.current = false
    clearTimer()
    if (!enabled) return
    timerRef.current = window.setTimeout(advance, LOAD_TIMEOUT_MS)

    // An unreachable host still fires the iframe's `load` (for the browser's own error
    // page), so ask the host directly. A no-cors request only rejects when it can't connect.
    const controller = new AbortController()
    fetch(new URL(source.movie('0')).origin, {
      method: 'HEAD',
      mode: 'no-cors',
      credentials: 'omit',
      signal: controller.signal,
    }).catch(() => {
      // Offline, every host fails; rotating wouldn't help.
      if (controller.signal.aborted || !navigator.onLine) return
      loadedRef.current = false
      advance()
    })
    return () => {
      clearTimer()
      controller.abort()
    }
  }, [embedKey, source, advance, enabled])

  const reset = useCallback(() => {
    setTried(new Set([active]))
  }, [active])

  const onIframeLoad = useCallback(() => {
    loadedRef.current = true
    clearTimer()
  }, [])

  const onIframeError = useCallback(() => {
    clearTimer()
    advance()
  }, [advance])

  const remaining = SOURCES.length - tried.size
  return { source, remaining, total: SOURCES.length, onIframeLoad, onIframeError, reset }
}
