import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import AdminShell from '../../components/admin/AdminShell'
import { adminApi } from '../../api/admin'
import { useAuth } from '../../context/AuthContext'
import { CountUp } from '../../components/ui/motion'
import { Spark } from '../../components/ui/charts'
import { formatILS } from './AdminDashboard'

export default function AdminHub() {
  const { user, isAdmin } = useAuth()
  const q = { enabled: isAdmin }
  const { data: summary } = useQuery({ queryKey: ['admin', 'summary'], queryFn: adminApi.summary, ...q })
  const { data: upm } = useQuery({ queryKey: ['admin', 'usersPerMonth'], queryFn: adminApi.usersPerMonth, ...q })

  const sections = [
    { to: '/admin/dashboard', title: 'לוח בקרה', description: 'משתמשים חדשים לפי חודש, הכנסות מתרומות ומשירותים.',
      stat: summary ? `${formatILS(summary.total_revenue)} הכנסות` : undefined },
    { to: '/admin/users', title: 'ניהול משתמשים', description: 'חיפוש משתמשים, פרטים, רכישות ותרומות, והרשאות מנהל.',
      stat: summary ? `${summary.total_users.toLocaleString('he-IL')} משתמשים` : undefined },
    { to: '/admin/grants', title: 'מענקים', description: 'מענקים מהסריקה היומית: סטטוס, הערות וטיוטות בקשה.' },
    { to: '/court-rulings', title: 'פסיקות', description: 'מאגר פסיקות בית המשפט לענייני משפחה, והפעלת איסוף.' },
  ]

  const growth = (upm?.data ?? []).slice(-12).map(d => d.count ?? 0)

  return (
    <AdminShell title={`שלום, ${user?.full_name?.split(' ')[0] || 'מנהל'}`} subtitle="מה קורה בעמותה היום.">
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            ['משתמשים', String(summary.total_users)],
            ['הכנסות', formatILS(summary.total_revenue)],
            ['מתנדבים', String(summary.active_volunteers)],
            ['מאמרים', String(summary.total_articles)],
          ].map(([l, v], i) => (
            <div key={l} className="panel !p-5">
              <p className="meta">{l}</p>
              <p className="font-[family-name:var(--font-display)] font-semibold text-[2rem] leading-tight mt-1 ltr text-right"><CountUp value={v} /></p>
              {i === 0 && growth.length > 1 && <div className="mt-2"><Spark values={growth} /></div>}
            </div>
          ))}
        </div>
      )}

      <h2 className="h3 mb-3">אזורי ניהול</h2>
      <div className="rule-top">
        {sections.map((s, i) => (
          <Link key={s.to} to={s.to} className="index-row md:!grid-cols-[56px_3fr_5fr_180px]">
            <span className="n">{String(i + 1).padStart(2, '0')}</span>
            <span className="h3">{s.title}</span>
            <span className="text-muted">{s.description}</span>
            <span className="go">{s.stat ?? 'פתיחה'} ←</span>
          </Link>
        ))}
      </div>
    </AdminShell>
  )
}
