import { Link } from 'react-router-dom'

interface HomeSectionProps {
  title: string
  /** Where the link beside the heading goes. */
  to: string
  linkText?: string
  children: React.ReactNode
}

/** A headed block on the home page. */
export default function HomeSection({ title, to, linkText = 'See all', children }: HomeSectionProps) {
  return (
    <section className="mb-16 max-[600px]:mb-12">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 className="text-[36px] font-normal leading-[1.15] max-[600px]:text-[30px]">{title}</h2>
        <Link
          to={to}
          aria-label={`${linkText}: ${title}`}
          className="shrink-0 text-[15px] text-fg-muted transition-colors duration-200 hover:text-fg"
        >
          {linkText}
        </Link>
      </div>
      {children}
    </section>
  )
}
