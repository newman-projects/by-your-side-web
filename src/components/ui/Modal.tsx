import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

export default function Modal({ open, onClose, title, children, size = 'md' }: Props) {
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open, onClose])

  if (!open) return null

  const sizeClass = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }[size]

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" data-no-reveal>
      <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm anim-fade-in" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} dir="rtl"
        className={`relative w-full ${sizeClass} max-h-[90vh] overflow-y-auto bg-elevated rounded-xl shadow-2xl anim-fade-up`}>
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-line">
          <h2 className="h3">{title}</h2>
          <button onClick={onClose} aria-label="סגירה" className="p-2 rounded-lg hover:bg-surface transition-colors text-muted">
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}
