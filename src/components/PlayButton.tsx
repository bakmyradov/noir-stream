interface PlayButtonProps {
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}

/** The main action on a title page. */
export default function PlayButton({ onClick, disabled, children }: PlayButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2.5 bg-accent text-bg border-none rounded-[2px] px-9 py-3 font-sans text-xs font-medium cursor-pointer mt-6 self-start transition-[filter,transform] duration-200 hover:brightness-110 hover:-translate-y-px disabled:opacity-60 disabled:cursor-default"
    >
      <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true">
        <path d="M1 1l8 5L1 11V1z"/>
      </svg>
      {children}
    </button>
  )
}
