import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

const ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6.5H9V21H4a1 1 0 0 1-1-1z" />,
  discover: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20.5 20.5-4.5-4.5" />
    </>
  ),
  library: <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" />,
}

function Tab({ to, icon, label }: { to: string; icon: keyof typeof ICONS; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className="flex-1 flex flex-col items-center justify-center gap-1 h-[54px] rounded-[18px] bg-white/6 text-[13px] leading-none font-medium text-fg-muted transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[current=page]:bg-accent/20 aria-[current=page]:text-accent"
    >
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ICONS[icon]}
      </svg>
      {label}
    </NavLink>
  )
}

/** The main navigation on phones, floating at the bottom of the screen. */
export default function TabBar() {
  const { user } = useAuth()
  return (
    <div className="min-[601px]:hidden">
      {/* Keeps the end of the page clear of the bar. */}
      <div className="h-[90px]" />
      <nav
        aria-label="Main"
        className="fixed inset-x-3 bottom-3 z-50 flex gap-1.5 p-1.5 rounded-[24px] bg-bg2 border border-white/12 shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
      >
        <Tab to="/" icon="home" label="Home" />
        <Tab to="/discover" icon="discover" label="Discover" />
        <Tab to="/search" icon="search" label="Search" />
        {user && <Tab to="/library" icon="library" label="Library" />}
      </nav>
    </div>
  )
}
