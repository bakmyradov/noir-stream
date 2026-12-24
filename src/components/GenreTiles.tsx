import { Link } from 'react-router-dom'
import Backdrop from './Backdrop'

// TMDB movie genre ids, each illustrated by a well-known film.
const GENRES = [
  { id: 80, name: 'Crime', film: 27205 }, // Inception
  { id: 878, name: 'Science fiction', film: 157336 }, // Interstellar
  { id: 35, name: 'Comedy', film: 293660 }, // Deadpool
  { id: 27, name: 'Horror', film: 346364 }, // It
  { id: 16, name: 'Animation', film: 150540 }, // Inside Out
  { id: 10749, name: 'Romance', film: 13 }, // Forrest Gump
  { id: 28, name: 'Action', film: 24428 }, // The Avengers
  { id: 18, name: 'Drama', film: 550 }, // Fight Club
]

/** Shortcuts into Discover, one per genre. */
export default function GenreTiles() {
  return (
    <ul aria-label="Movie genres" className="list-none grid grid-cols-4 gap-4 mb-16 max-[900px]:grid-cols-2 max-[600px]:gap-3 max-[600px]:mb-12">
      {GENRES.map((g) => (
        <li key={g.id}>
          <Link
            to={`/discover?genres=${g.id}`}
            className="relative block rounded-[3px] outline-2 outline-offset-3 outline-transparent transition-[outline-color] duration-200 hover:outline-white/40 focus-visible:outline-accent"
          >
            <Backdrop type="movie" id={g.film} className="aspect-[16/8.4]" />
            <span className="absolute inset-0 flex items-end px-4.5 pb-2.5 rounded-[3px] bg-linear-to-b from-transparent from-30% to-bg/90 font-heading text-[30px] leading-tight text-fg max-[600px]:px-3 max-[600px]:text-[24px]">
              {g.name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
