import { useState } from 'react'

// Roughly what fits in three lines on a phone.
const LONG_OVERVIEW = 110

/** A title's synopsis, cut to three lines on phones until the reader asks for more. */
export default function Overview({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const long = text.length > LONG_OVERVIEW
  return (
    <div className="max-w-[560px] mt-4 max-[600px]:order-1">
      <p
        id="overview"
        className={`text-sm leading-[1.75] text-fg-muted font-light ${long && !open ? 'max-[600px]:line-clamp-3' : ''}`}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls="overview"
          onClick={() => setOpen((v) => !v)}
          className="min-[601px]:hidden mt-2 bg-transparent border-none p-0 text-[14px] text-accent cursor-pointer hover:underline underline-offset-2"
        >
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  )
}
