import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BarChart3, Users, Landmark, ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import AdminShell from '../../components/admin/AdminShell'
import { adminApi } from '../../api/admin'
import { useAuth } from '../../context/AuthContext'

interface Section {
  to: string
  title: string
  description: string
  icon: ReactNode
  color: string
  stat?: string
}

export default function AdminHub() {
  const { user, isAdmin } = useAuth()
  const { data: summary } = useQuery({
    queryKey: ['admin', 'summary'],
    queryFn: adminApi.summary,
    enabled: isAdmin,
  })

  const sections: Section[] = [
    {
      to: '/admin/dashboard',
      title: 'לוח בקרה',
      description: 'סיכום נתונים, משתמשים חדשים לפי חודש והכנסות מתרומות ושירותים',
      icon: <BarChart3 size={22} className="text-[#4338ca]" />,
      color: 'bg-[#EEF2FF]',
      stat: summary ? `₪${summary.total_revenue.toLocaleString('he-IL')} סה״כ הכנסות` : undefined,
    },
    {
      to: '/admin/users',
      title: 'ניהול משתמשים',
      description: 'חיפוש משתמשים, צפייה בפרטים, רכישות ותרומות, והרשאות מנהל',
      icon: <Users size={22} className="text-green-600" />,
      color: 'bg-green-50',
      stat: summary ? `${summary.total_users} משתמשים` : undefined,
    },
    {
      to: '/admin/grants',
      title: 'מענקים',
      description: 'מענקים שנמצאו בסריקה היומית, סטטוס, הערות וטיוטות בקשה',
      icon: <Landmark size={22} className="text-amber-600" />,
      color: 'bg-amber-50',
    },
  ]

  return (
    <AdminShell
      title="פאנל ניהול"
      subtitle={`שלום, ${user?.full_name || user?.email || ''}`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map(s => (
          <Link
            key={s.to}
            to={s.to}
            className="group bg-white rounded-3xl border border-[#e5e7eb] p-6 shadow-sm hover:border-[#1e40af] hover:shadow-md transition-all flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.color}`}>
                {s.icon}
              </div>
              <ChevronLeft size={18} className="text-[#9ca3af] group-hover:text-[#1e40af] transition-colors" />
            </div>
            <div>
              <h2 className="text-[18px] font-black text-[#1e1b4b] mb-1">{s.title}</h2>
              <p className="text-[13px] text-[#6b7280] leading-relaxed">{s.description}</p>
            </div>
            {s.stat && <p className="text-[12px] font-semibold text-[#1e40af] mt-auto">{s.stat}</p>}
          </Link>
        ))}
      </div>
    </AdminShell>
  )
}
