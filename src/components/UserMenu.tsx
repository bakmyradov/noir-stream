import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

function initialsFor(user: { email?: string; user_metadata?: { display_name?: string } }) {
  const name = user.user_metadata?.display_name?.trim()
  if (name) {
    const parts = name.split(/\s+/)
    return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?'
  }
  return (user.email?.[0] ?? '?').toUpperCase()
}

export default function UserMenu() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return (
      <Link
        to={`/auth?redirect=${redirect}`}
        className="shrink-0 inline-flex items-center h-9 px-4.5 rounded-[3px] bg-accent text-bg text-[15px] font-medium transition-[filter] duration-200 hover:brightness-110"
      >
        Sign in
      </Link>
    )
  }

  return (
    <div className="shrink-0 relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account"
        className="flex items-center justify-center size-9 rounded-full bg-accent/15 border border-accent2 text-accent text-[14px] font-medium cursor-pointer transition-colors duration-200 hover:bg-accent/25"
      >
        {initialsFor(user)}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+6px)] w-max min-w-44 max-w-[calc(100vw-40px)] bg-[rgba(12,12,20,0.98)] border border-white/10 rounded-[2px] shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-md py-1.5 z-50"
        >
          <div className="px-3.5 py-2 text-[14px] text-fg-muted truncate border-b border-white/6">
            {user.email}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              setOpen(false)
              await signOut()
              navigate('/')
            }}
            className="w-full text-left px-3.5 py-2 text-xs text-fg-muted hover:text-fg hover:bg-white/5 cursor-pointer bg-transparent border-none font-sans"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
