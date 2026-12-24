interface DetailSectionProps {
  label: string
  children: React.ReactNode
  /** Extra controls on the right of the heading row (tabs, sort…). */
  actions?: React.ReactNode
}

/** A titled block under a detail page's hero. */
export default function DetailSection({ label, children, actions }: DetailSectionProps) {
  return (
    <section className="px-12 pb-16 max-[600px]:px-5 max-[600px]:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="text-[36px] font-normal leading-[1.15] max-[600px]:text-[30px]">{label}</h2>
        {actions}
      </div>
      {children}
    </section>
  )
}
