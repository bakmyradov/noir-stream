import { Component, type ReactNode } from 'react'

/** Shows a way out when a page crashes or its code can't be loaded, instead of a blank screen. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="flex flex-col items-center justify-center gap-4 min-h-svh px-5 text-center text-[13px] text-fg-muted">
        Something went wrong.
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 rounded-[2px] border border-white/12 font-sans text-[11px] tracking-[0.18em] uppercase text-fg-muted cursor-pointer transition-all duration-200 hover:border-white/25 hover:text-fg"
        >
          Reload
        </button>
        {/* A full page load, so a page that crashes every time can be left. */}
        <a href="/" className="text-accent hover:underline underline-offset-2">Go to the home page</a>
      </div>
    )
  }
}
