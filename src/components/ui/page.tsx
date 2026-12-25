import type { ReactNode } from 'react'
import { SplitText } from './motion'

/** Top of an inner page: eyebrow + animated headline on the right, lead on the left. */
export function PageHead({ eyebrow, title, lead, children, compact = false }: {
  eyebrow: string; title: string; lead?: ReactNode; children?: ReactNode; compact?: boolean
}) {
  return (
    <section className="page-head" style={compact ? { paddingBottom: 32 } : undefined}>
      <div className="wrap grid grid-cols-1 md:grid-cols-[7fr_5fr] gap-6 md:gap-12 items-end">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <SplitText text={title} className="display mt-3.5" />
        </div>
        {(lead || children) && (
          <div>
            {lead && <p className="lead text-muted">{lead}</p>}
            {children}
          </div>
        )}
      </div>
    </section>
  )
}

/** Section heading: numbered eyebrow + title on the right, explanatory lead on the left. */
export function SectionHead({ idx, eyebrow, title, lead, action }: {
  idx?: string; eyebrow: string; title: ReactNode; lead?: ReactNode; action?: ReactNode
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[4fr_8fr] gap-4 md:gap-12 mb-10 items-start">
      <div>
        <p className="eyebrow">{idx && <span className="idx">{idx}</span>} {eyebrow}</p>
        <h2 className="h2 mt-2.5">{title}</h2>
      </div>
      {(lead || action) && (
        <div className="md:pt-9 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          {lead && <p className="lead text-muted">{lead}</p>}
          {action}
        </div>
      )}
    </div>
  )
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="panel-quiet text-center py-12">
      <p className="h3">{title}</p>
      {text && <p className="meta mt-1.5">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export const formatILS = (n: number) => `₪${Math.round(n).toLocaleString('en-US')}`
export const formatDateHe = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(iso).toLocaleDateString('he-IL', opts)
