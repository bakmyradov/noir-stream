import { useState } from 'react'
import { useEmbedFallback } from '../hooks/useEmbedFallback'
import { DEFAULT_SOURCE } from '../sources'
import type { Source } from '../types'
import SourceSelector from './SourceSelector'

interface PlayerProps {
  /** Identifies the movie or episode; changing it restarts the source fallback. */
  mediaKey: string
  title: string
  urlFor: (source: Source) => string
  /** Shown between the player and its source buttons. */
  children?: React.ReactNode
}

/** The embedded third-party player with its source buttons. Mount it once the user presses Play. */
export default function Player({ mediaKey, title, urlFor, children }: PlayerProps) {
  const [sourceId, setSourceId] = useState(DEFAULT_SOURCE)
  const { source, remaining, total, onIframeLoad, onIframeError, reset } = useEmbedFallback(
    sourceId,
    setSourceId,
    mediaKey,
  )

  return (
    <>
      {/* Clear the fixed Topbar so the embed's own top controls stay clickable. The height cap
          leaves room for the bars below; short screens (phones held sideways) skip that room. */}
      <div className="w-full aspect-video max-h-[calc(100svh-60px)] [@media(min-height:600px)]:max-h-[calc(100svh-200px)] bg-black overflow-hidden mt-[60px] max-[600px]:mt-[52px]">
        {/* Cross-origin iframes don't reliably emit `error`; the watchdog
            inside useEmbedFallback is the primary fallback path. */}
        <iframe
          key={`${mediaKey}-${sourceId}`}
          src={urlFor(source)}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          title={title}
          onLoad={onIframeLoad}
          onError={onIframeError}
          className="size-full border-none block"
        />
      </div>
      {children}
      <SourceSelector
        active={sourceId}
        remaining={remaining}
        total={total}
        onChange={(id) => { setSourceId(id); reset() }}
      />
    </>
  )
}
