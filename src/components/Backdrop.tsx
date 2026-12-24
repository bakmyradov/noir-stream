import { useEffect, useState } from 'react'
import { getBackdrop, IMG } from '../api'
import type { MediaType } from '../types'

/** A title's wide artwork, looked up by id. Stays a plain dark tile if there is none. */
export default function Backdrop({ type, id, className = '' }: { type: MediaType; id: number; className?: string }) {
  const [path, setPath] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    getBackdrop(type, id)
      .then((p) => {
        if (!cancelled) setPath(p)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [type, id])

  const src = IMG.wide(path)
  return (
    <div className={`overflow-hidden rounded-[3px] bg-bg3 ${className}`}>
      {src && <img src={src} alt="" className="size-full object-cover" />}
    </div>
  )
}
