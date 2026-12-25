import { useQuery } from '@tanstack/react-query'
import AdminShell from '../../components/admin/AdminShell'
import { adminApi, type MonthPoint } from '../../api/admin'
import { useAuth } from '../../context/AuthContext'
import { LineChart, Bars, Donut, Spark } from '../../components/ui/charts'
import { CountUp } from '../../components/ui/motion'

export function formatILS(n: number) {
  return '₪' + n.toLocaleString('he-IL', { maximumFractionDigits: 2 })
}

const monthLabel = (m: string) => `${m.split('-')[1]}/${m.slice(2, 4)}`

function Kpi({ label, value, spark, color }: { label: string; value: string; spark?: number[]; color?: string }) {
  return (
    <div className="panel !p-5 min-w-0">
      <p className="meta">{label}</p>
      <p className="font-[family-name:var(--font-display)] font-semibold text-[1.75rem] leading-tight mt-1 ltr text-right whitespace-nowrap"><CountUp value={value} /></p>
      {spark && spark.length > 1 && <div className="mt-2"><Spark values={spark} color={color} /></div>}
    </div>
  )
}

function ChartPanel({ title, footer, empty, children, className = '' }: { title: string; footer?: string; empty: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={`panel ${className}`}>
      <div className="flex justify-between items-baseline gap-3"><h3 className="h3">{title}</h3>{footer && <span className="meta">{footer}</span>}</div>
      <div className="mt-4">{empty ? <div className="h-40 flex items-center justify-center meta">אין נתונים זמינים</div> : children}</div>
    </div>
  )
}

const series = (d: MonthPoint[] | undefined, n = 12) => (d ?? []).slice(-n)

export default function AdminDashboard() {
  const { isAdmin } = useAuth()
  const q = { enabled: isAdmin }
  const summary = useQuery({ queryKey: ['admin', 'summary'], queryFn: adminApi.summary, ...q })
  const usersPerMonth = useQuery({ queryKey: ['admin', 'usersPerMonth'], queryFn: adminApi.usersPerMonth, ...q })
  const donations = useQuery({ queryKey: ['admin', 'donationsRevenue'], queryFn: adminApi.donationsRevenue, ...q })
  const services = useQuery({ queryKey: ['admin', 'servicesRevenue'], queryFn: adminApi.servicesRevenue, ...q })

  const s = summary.data
  const failed = [summary, usersPerMonth, donations, services].every(r => r.isError)
  const users = series(usersPerMonth.data?.data)
  const don = series(donations.data?.data)
  const svc = series(services.data?.data)
  const num = (d: MonthPoint[], f: 'count' | 'revenue') => d.map(p => p[f] ?? 0)

  return (
    <AdminShell title="לוח בקרה" subtitle="סיכום נתוני המערכת" backTo="/admin">
      {failed && <p className="error-box mb-6" role="alert">טעינת נתוני הניהול נכשלה. בדקו את החיבור ונסו שוב.</p>}

      {summary.isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="panel h-28 animate-pulse" />)}
        </div>
      ) : s && (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <Kpi label="סה״כ משתמשים" value={String(s.total_users)} spark={num(users, 'count')} />
          <Kpi label="סה״כ הכנסות" value={formatILS(s.total_revenue)} />
          <Kpi label="מתרומות" value={formatILS(s.donations_revenue)} spark={num(don, 'revenue')} color="#8cb43c" />
          <Kpi label="משירותים" value={formatILS(s.services_revenue)} spark={num(svc, 'revenue')} color="#f0962e" />
          <Kpi label="מתנדבים" value={String(s.active_volunteers)} />
          <Kpi label="מאמרים" value={String(s.total_articles)} />
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[8fr_4fr] gap-6">
        <ChartPanel title="משתמשים חדשים לפי חודש" footer={`סה״כ ${usersPerMonth.data?.total_users ?? '—'}`} empty={users.length < 2}>
          <LineChart values={num(users, 'count')} labels={users.map(d => monthLabel(d.month))} />
        </ChartPanel>
        <ChartPanel title="פילוח הכנסות" empty={!s || s.total_revenue <= 0}>
          {s && <Donut values={[s.donations_revenue, s.services_revenue]} labels={['תרומות', 'שירותים']} center={formatILS(s.total_revenue)} sub="סה״כ" size={160} />}
        </ChartPanel>
        <ChartPanel title="הכנסות מתרומות" footer={donations.data ? `סה״כ ${formatILS(donations.data.total_revenue)}` : undefined} empty={!don.length}>
          <Bars values={num(don.slice(-6), 'revenue')} labels={don.slice(-6).map(d => monthLabel(d.month))} />
        </ChartPanel>
        <ChartPanel title="הכנסות משירותים" footer={services.data ? `סה״כ ${formatILS(services.data.total_revenue)}` : undefined} empty={!svc.length}>
          <Bars values={num(svc.slice(-6), 'revenue')} labels={svc.slice(-6).map(d => monthLabel(d.month))} />
        </ChartPanel>
      </div>
    </AdminShell>
  )
}
