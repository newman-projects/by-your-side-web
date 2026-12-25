import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowRight, LayoutGrid, BarChart3, Users, Landmark, Scale, ExternalLink, Menu, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Loading from '../ui/Loading'

interface AdminShellProps {
  title: string
  subtitle?: string
  /** Where the back link points. Leave out on the /admin hub itself. */
  backTo?: string
  backLabel?: string
  actions?: ReactNode
  children: ReactNode
}

const nav = [
  { to: '/admin', label: 'סקירה', icon: LayoutGrid, end: true },
  { to: '/admin/dashboard', label: 'לוח בקרה', icon: BarChart3 },
  { to: '/admin/users', label: 'משתמשים', icon: Users },
  { to: '/admin/grants', label: 'מענקים', icon: Landmark },
  { to: '/court-rulings', label: 'פסיקות', icon: Scale },
]

/** Shared sidebar layout and admin-only guard for every /admin page. */
export default function AdminShell({
  title, subtitle, backTo, backLabel = 'חזרה לפאנל הניהול', actions, children,
}: AdminShellProps) {
  const { isAdmin, loading, user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!loading && !isAdmin) navigate('/login', { replace: true })
  }, [loading, isAdmin, navigate])

  if (loading || !isAdmin) return <Loading fullScreen />

  const name = user?.full_name || user?.email || ''

  const sidebar = (
    <nav aria-label="ניווט ניהול" className="flex flex-col h-full">
      <Link to="/admin" className="flex items-center gap-3 px-5 h-16 border-b border-[#21395c]">
        <img src="/logo.png" alt="" className="h-9 w-auto bg-white rounded-md p-0.5" />
        <span className="font-[family-name:var(--font-display)] font-semibold text-white">ניהול</span>
      </Link>
      <ul className="flex-1 p-3 space-y-1">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[.95rem] transition-colors ${isActive ? 'bg-[#1b3a63] text-white font-semibold shadow-[inset_-3px_0_0_var(--color-warm)]' : 'text-[#b9c6d8] hover:text-white hover:bg-[#16304f]'}`}>
              <Icon size={18} />{label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="p-4 border-t border-[#21395c]">
        <div className="flex items-center gap-3">
          <span className="avatar !bg-[#1b3a63] !text-white">{name.charAt(0).toUpperCase() || '?'}</span>
          <div className="min-w-0"><p className="text-white text-[.9rem] font-semibold truncate">{name}</p><p className="text-[.75rem] text-[#8ea2bd]">מנהל</p></div>
        </div>
        <Link to="/" className="mt-4 flex items-center gap-2 text-[.85rem] text-[#b9c6d8] hover:text-white"><ExternalLink size={14} />לאתר</Link>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="hidden lg:block bg-navy sticky top-0 h-screen" data-no-reveal>{sidebar}</aside>

      {/* mobile top bar + drawer */}
      <div className="lg:hidden flex items-center justify-between h-14 px-4 bg-navy text-white sticky top-0 z-40">
        <span className="font-[family-name:var(--font-display)] font-semibold">ניהול · לצדכם</span>
        <button onClick={() => setOpen(true)} aria-label="פתיחת תפריט" aria-expanded={open}><Menu size={22} /></button>
      </div>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50" data-no-reveal>
          <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
          <aside className="absolute top-0 right-0 bottom-0 w-[260px] bg-navy anim-fade-up">
            <button onClick={() => setOpen(false)} aria-label="סגירת תפריט" className="absolute left-3 top-4 text-white"><X size={20} /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <main id="main" className="min-w-0 px-5 md:px-10 py-8">
        {backTo && (
          <Link to={backTo} className="meta inline-flex items-center gap-1.5 hover:text-brand mb-4"><ArrowRight size={14} />{backLabel}</Link>
        )}
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8 pb-6 border-b border-line">
          <div>
            <h1 className="display !text-[clamp(1.75rem,3vw,2.5rem)]">{title}</h1>
            {subtitle && <p className="text-muted mt-1.5">{subtitle}</p>}
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  )
}
