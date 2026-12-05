import { useQuery } from '@tanstack/react-query'
import { Users, TrendingUp, Heart, BookOpen, HandCoins, ShoppingBag } from 'lucide-react'
import type { ReactNode } from 'react'
import AdminShell from '../../components/admin/AdminShell'
import { adminApi, type MonthPoint } from '../../api/admin'
import { useAuth } from '../../context/AuthContext'

export function formatILS(n: number) {
  return '₪' + n.toLocaleString('he-IL', { maximumFractionDigits: 2 })
}

function StatCard({ icon, label, value, color }: { icon: ReactNode; label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white rounded-3xl border border-[#e5e7eb] px-5 py-4 flex flex-col gap-2 shadow-sm">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>{icon}</div>
      <p className="text-[26px] font-black text-[#1e1b4b] leading-none">{value}</p>
      <p className="text-[13px] text-[#6b7280]">{label}</p>
    </div>
  )
}

/** Simple CSS bar chart of the last 6 months. */
function BarChart({ data, field, color, money }: { data: MonthPoint[]; field: 'count' | 'revenue'; color: string; money?: boolean }) {
  const last6 = data.slice(-6)
  const max = Math.max(...last6.map(d => d[field] ?? 0), 1)
  return (
    <div className="flex items-end gap-2 h-36 w-full">
      {last6.map(d => {
        const v = d[field] ?? 0
        return (
          <div key={d.month} className="flex flex-col items-center flex-1 gap-1 h-full justify-end">
            <span className="text-[10px] text-[#6b7280] font-medium leading-none">
              {v > 0 ? (money ? formatILS(v) : v) : ''}
            </span>
            <div className={`w-full rounded-t-lg ${color}`} style={{ height: `${Math.max(Math.round((v / max) * 100), 4)}%` }} />
            <span className="text-[10px] text-[#9ca3af] leading-none">{d.month.split('-')[1]}/{d.month.slice(2, 4)}</span>
          </div>
        )
      })}
    </div>
  )
}

function ChartCard({ title, icon, footer, children, empty }: { title: string; icon: ReactNode; footer: string; children: ReactNode; empty: boolean }) {
  return (
    <div className="bg-white rounded-3xl border border-[#e5e7eb] p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="text-[14px] font-bold text-[#1e1b4b]">{title}</h3>
      </div>
      {empty
        ? <div className="h-36 flex items-center justify-center text-[#9ca3af] text-[13px]">אין נתונים זמינים</div>
        : children}
      <p className="text-[12px] text-[#6b7280] mt-3">{footer}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const { isAdmin } = useAuth()
  const q = { enabled: isAdmin }
  const summary = useQuery({ queryKey: ['admin', 'summary'], queryFn: adminApi.summary, ...q })
  const usersPerMonth = useQuery({ queryKey: ['admin', 'usersPerMonth'], queryFn: adminApi.usersPerMonth, ...q })
  const donations = useQuery({ queryKey: ['admin', 'donationsRevenue'], queryFn: adminApi.donationsRevenue, ...q })
  const services = useQuery({ queryKey: ['admin', 'servicesRevenue'], queryFn: adminApi.servicesRevenue, ...q })

  const s = summary.data
  const failed = [summary, usersPerMonth, donations, services].every(r => r.isError)

  return (
    <AdminShell title="לוח בקרה" subtitle="סיכום נתוני המערכת" backTo="/admin">
      {failed && (
        <div className="bg-red-50 text-red-700 text-[14px] rounded-2xl px-4 py-3 mb-6">
          טעינת נתוני הניהול נכשלה. בדקו את החיבור ונסו שוב.
        </div>
      )}

      {summary.isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="bg-white rounded-3xl border border-[#e5e7eb] h-28 animate-pulse" />)}
        </div>
      ) : s && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <StatCard icon={<Users size={18} className="text-[#4338ca]" />} label="סה״כ משתמשים" value={s.total_users} color="bg-[#EEF2FF]" />
          <StatCard icon={<TrendingUp size={18} className="text-green-600" />} label="סה״כ הכנסות" value={formatILS(s.total_revenue)} color="bg-green-50" />
          <StatCard icon={<HandCoins size={18} className="text-emerald-600" />} label="הכנסות מתרומות" value={formatILS(s.donations_revenue)} color="bg-emerald-50" />
          <StatCard icon={<ShoppingBag size={18} className="text-orange-500" />} label="הכנסות משירותים" value={formatILS(s.services_revenue)} color="bg-orange-50" />
          <StatCard icon={<Heart size={18} className="text-rose-500" />} label="מתנדבים" value={s.active_volunteers} color="bg-rose-50" />
          <StatCard icon={<BookOpen size={18} className="text-amber-600" />} label="מאמרים" value={s.total_articles} color="bg-amber-50" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ChartCard
          title="משתמשים לפי חודש"
          icon={<Users size={15} className="text-[#4338ca]" />}
          footer={`סה״כ משתמשים: ${usersPerMonth.data?.total_users ?? '—'}`}
          empty={!usersPerMonth.data?.data.length}
        >
          <BarChart data={usersPerMonth.data?.data ?? []} field="count" color="bg-[#818cf8]" />
        </ChartCard>
        <ChartCard
          title="הכנסות מתרומות"
          icon={<HandCoins size={15} className="text-green-600" />}
          footer={`סה״כ: ${donations.data ? formatILS(donations.data.total_revenue) : '—'}`}
          empty={!donations.data?.data.length}
        >
          <BarChart data={donations.data?.data ?? []} field="revenue" color="bg-green-400" money />
        </ChartCard>
        <ChartCard
          title="הכנסות משירותים"
          icon={<ShoppingBag size={15} className="text-orange-500" />}
          footer={`סה״כ: ${services.data ? formatILS(services.data.total_revenue) : '—'}`}
          empty={!services.data?.data.length}
        >
          <BarChart data={services.data?.data ?? []} field="revenue" color="bg-orange-400" money />
        </ChartCard>
      </div>
    </AdminShell>
  )
}
