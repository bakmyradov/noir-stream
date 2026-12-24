import { useSyncExternalStore } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import LogoMark from './LogoMark'
import SearchBar from './SearchBar'
import UserMenu from './UserMenu'

interface TopbarProps {
  /** Leave search out, for pages that have their own search input. */
  hideSearch?: boolean
}

const linkClasses =
  'text-[15px] text-fg-muted transition-colors duration-200 hover:text-fg aria-[current=page]:text-fg max-[600px]:hidden'

// The page scrolls inside <body>, not the window (see ScrollManager in App.tsx).
function subscribeToScroll(onChange: () => void) {
  document.body.addEventListener('scroll', onChange, { passive: true })
  return () => document.body.removeEventListener('scroll', onChange)
}
const isScrolled = () => document.body.scrollTop > 8

/** The bar at the top of every page. On phones its links move to TabBar. */
export default function Topbar({ hideSearch = false }: TopbarProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex items-center gap-7 px-12 h-[60px] max-[600px]:px-5 max-[600px]:h-[52px] max-[600px]:gap-4 ${
        scrolled ? 'bg-bg' : 'bg-linear-to-b from-[rgba(8,8,16,0.98)] to-[rgba(8,8,16,0)]'
      }`}
    >
      {/* The installed app has no browser Back button. */}
      {pathname !== '/' && (
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="hidden [@media(display-mode:standalone)]:flex items-center justify-center size-9 -ml-2.5 -mr-3 shrink-0 bg-transparent border-none text-fg-muted cursor-pointer transition-colors duration-200 hover:text-fg"
        >
          <svg width="16" height="16" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6.5 1L2.5 5l4 4" />
          </svg>
        </button>
      )}
      <Link to="/" aria-label="Noir home" className="flex items-center gap-2.5 font-heading text-[26px] tracking-[0.2em] text-fg">
        <span className="text-accent">
          <LogoMark size={32} />
        </span>
        NOIR
      </Link>
      <nav aria-label="Main" className="flex items-center gap-7">
        <NavLink to="/" end className={linkClasses}>Home</NavLink>
        <NavLink to="/discover" className={linkClasses}>Discover</NavLink>
        {user && <NavLink to="/library" className={linkClasses}>Library</NavLink>}
      </nav>
      <div className="flex-1 flex justify-end items-center gap-4">
        {!hideSearch && (
          <div className="flex-1 max-w-[320px] max-[600px]:hidden">
            <SearchBar variant="topbar" />
          </div>
        )}
        <UserMenu />
      </div>
    </header>
  )
}
