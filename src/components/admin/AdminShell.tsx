import { useEffect, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

interface AdminShellProps {
  title: string
  subtitle?: string
  /** Where the back link points. Leave out on the /admin hub itself. */
  backTo?: string
  backLabel?: string
  actions?: ReactNode
  children: ReactNode
}

/** Shared layout and admin-only guard for every /admin page. */
export default function AdminShell({
  title, subtitle, backTo, backLabel = 'חזרה לפאנל הניהול', actions, children,
}: AdminShellProps) {
  const { isAdmin, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !isAdmin) navigate('/login', { replace: true })
  }, [loading, isAdmin, navigate])

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFF] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#1e40af]" />
      </div>
    )
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFF] px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <Link
          to={backTo ?? '/'}
          className="inline-flex items-center gap-1.5 text-[#6b7280] text-[13px] hover:text-[#1e40af] transition-colors mb-5"
        >
          <ArrowRight size={14} />
          {backTo ? backLabel : 'חזרה לאתר'}
        </Link>

        <div className="flex items-center justify-between mb-7 flex-wrap gap-3">
          <div>
            <h1 className="text-[28px] font-black text-[#1e1b4b]">{title}</h1>
            {subtitle && <p className="text-[13px] text-[#6b7280] mt-1">{subtitle}</p>}
          </div>
          {actions}
        </div>

        {children}
      </div>
    </div>
  )
}
