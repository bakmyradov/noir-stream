import { useEffect, useState } from 'react'
import { getHomeList, type HomeList } from '../api'
import { resultKey, yearOf } from '../media'
import type { MediaSummary } from '../types'
import HomeSection from './HomeSection'
import { PosterGrid, ResultCard, SHORT_GRID_SIZE, shortGridItem } from './PosterCard'

/** One of the home page's title lists, as a grid of large posters. */
export default function TitleGrid({ title, to, list }: { title: string; to: string; list: HomeList }) {
  const [items, setItems] = useState<MediaSummary[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    getHomeList(list)
      .then((found) => {
        if (!cancelled) setItems(found)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [list, attempt])

  return (
    <HomeSection title={title} to={to}>
      {failed ? (
        <p role="alert" className="text-[15px] text-fg-muted">
          Couldn’t load this list.{' '}
          <button
            type="button"
            onClick={() => {
              setFailed(false)
              setAttempt((n) => n + 1)
            }}
            className="text-accent underline-offset-2 hover:underline cursor-pointer bg-transparent border-none p-0"
          >
            Try again
          </button>
        </p>
      ) : (
        <PosterGrid>
          {items
            ? items.map((item) => (
                <ResultCard key={resultKey(item)} item={item} subtitle={yearOf(item)} className={shortGridItem} />
              ))
            : // Hold the space so the page doesn't jump, and Back can restore the scroll position.
              Array.from({ length: SHORT_GRID_SIZE }, (_, i) => (
                <div key={i} className={shortGridItem}>
                  <div className="aspect-[2/3] rounded-[3px] bg-bg3" />
                  <div className="h-[59px]" />
                </div>
              ))}
        </PosterGrid>
      )}
    </HomeSection>
  )
}
