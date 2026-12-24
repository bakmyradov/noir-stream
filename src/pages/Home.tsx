import { Link } from 'react-router-dom'
import { TMDB_KEY_PRESENT } from '../api'
import { useAuth } from '../auth/useAuth'
import ContinueWatching from '../components/ContinueWatching'
import GenreTiles from '../components/GenreTiles'
import { PageLoading } from '../components/PageState'
import SearchBar from '../components/SearchBar'
import TitleGrid from '../components/TitleGrid'
import Topbar from '../components/Topbar'

const popularMovies = <TitleGrid title="Popular movies" to="/discover" list="popularMovies" />
const popularSeries = <TitleGrid title="Popular series" to="/discover?type=tv" list="popularSeries" />
const topMovies = <TitleGrid title="Highest rated movies" to="/discover?sort=rating" list="topMovies" />
const topSeries = <TitleGrid title="Highest rated series" to="/discover?type=tv&sort=rating" list="topSeries" />

export default function Home() {
  const { user, loading } = useAuth()
  // Wait to know who's here, so a signed-in user never sees the guest page flash by.
  if (loading) return <PageLoading />
  return user ? <UserHome /> : <GuestHome />
}

function UserHome() {
  return (
    <div className="min-h-svh bg-bg">
      <Topbar />
      <main className="px-12 pt-[92px] max-[600px]:px-5 max-[600px]:pt-[72px]">
        <h1 className="sr-only">Home</h1>
        <MissingKeyNotice />
        <ContinueWatching />
        {popularMovies}
        {topSeries}
        {popularSeries}
        {topMovies}
      </main>
    </div>
  )
}

function GuestHome() {
  return (
    <div className="min-h-svh bg-bg">
      <Topbar hideSearch />
      <main className="px-12 pt-[128px] max-[600px]:px-5 max-[600px]:pt-[84px]">
        <MissingKeyNotice />
        {/* Its own stacking context: suggestions cover the tiles below but not the top bar. */}
        <div className="relative z-10 mb-14 max-w-[760px] max-[600px]:mb-9">
          <h1 className="text-[68px] font-normal leading-[1.05] mb-7 max-[600px]:text-[46px] max-[600px]:mb-5">
            What do you want to watch?
          </h1>
          <SearchBar />
          <p className="mt-4 text-[16px] text-fg-muted">Pick something and press Play. You don’t need an account.</p>
        </div>
        <GenreTiles />
        {popularMovies}
        <section className="flex items-center justify-between gap-8 mb-16 px-10 py-9 rounded-[3px] bg-bg3 max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-5 max-[600px]:mb-12 max-[600px]:px-6 max-[600px]:py-7">
          <div>
            <h2 className="text-[36px] font-normal leading-[1.15] max-[600px]:text-[30px]">Pick up where you left off</h2>
            <p className="mt-1.5 text-[16px] text-fg-muted">
              Sign in and Noir remembers the episode you’re on and keeps a watchlist for you.
            </p>
          </div>
          <Link
            to="/auth"
            className="shrink-0 inline-flex items-center h-[46px] px-6.5 rounded-[3px] bg-accent text-bg text-[16px] font-medium transition-[filter] duration-200 hover:brightness-110"
          >
            Sign in
          </Link>
        </section>
        {topSeries}
        {topMovies}
      </main>
    </div>
  )
}

function MissingKeyNotice() {
  if (TMDB_KEY_PRESENT) return null
  return (
    <div role="alert" className="mb-8 px-4 py-2.5 rounded-[2px] border border-red-500/30 bg-red-500/5 text-[14px] text-red-300/90">
      Missing <code className="font-mono">VITE_TMDB_API_KEY</code>. Search and title lists are unavailable.
    </div>
  )
}
