import { useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Shield, Trash2, Mail, Phone, Calendar } from 'lucide-react'
import AdminShell from '../../components/admin/AdminShell'
import { adminApi } from '../../api/admin'
import { useAuth } from '../../context/AuthContext'
import { formatILS } from './AdminDashboard'
import { formatDate, initials } from './AdminUsers'

function Section({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <div className="bg-white rounded-3xl border border-[#e5e7eb] shadow-sm overflow-hidden">
      <div className="px-5 py-3 bg-[#F8FAFF] border-b border-[#f3f4f6] flex items-center justify-between">
        <h3 className="text-[14px] font-bold text-[#1e1b4b]">{title}</h3>
        <span className="text-[12px] text-[#6b7280]">{count}</span>
      </div>
      {count === 0 ? <p className="text-[13px] text-[#9ca3af] px-5 py-6 text-center">אין רשומות</p> : children}
    </div>
  )
}

function Row({ main, sub, side }: { main: ReactNode; sub?: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-5 py-3 border-b border-[#f3f4f6] last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-[14px] text-[#1e1b4b] font-medium truncate">{main}</p>
        {sub && <p className="text-[12px] text-[#6b7280] mt-0.5">{sub}</p>}
      </div>
      {side && <div className="shrink-0 text-[13px] font-semibold text-[#374151]">{side}</div>}
    </div>
  )
}

export default function AdminUserDetail() {
  const { id = '' } = useParams()
  const { user: me, isAdmin } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [actionError, setActionError] = useState('')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin', 'user', id],
    queryFn: () => adminApi.getUser(id),
    enabled: isAdmin && !!id,
  })

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin', 'user', id] })
    qc.invalidateQueries({ queryKey: ['admin', 'users'] })
    qc.invalidateQueries({ queryKey: ['admin', 'summary'] })
  }

  const toggleAdmin = useMutation({
    mutationFn: (value: boolean) => adminApi.setAdmin(id, value),
    onMutate: () => setActionError(''),
    onSuccess: refresh,
    onError: (e: Error) => setActionError(e.message),
  })

  const remove = useMutation({
    mutationFn: () => adminApi.deleteUser(id),
    onMutate: () => setActionError(''),
    onSuccess: () => { refresh(); navigate('/admin/users') },
    onError: (e: Error) => setActionError(e.message),
  })

  const u = data?.user
  const isSelf = u?.id === me?.id
  const st = data?.statistics

  return (
    <AdminShell
      title={u?.full_name || u?.email || 'פרטי משתמש'}
      subtitle="פרטי משתמש, רכישות, תרומות והרשאות"
      backTo="/admin/users"
      backLabel="חזרה לרשימת המשתמשים"
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-[#1e40af]" />
        </div>
      ) : isError || !data || !u ? (
        <p className="text-center text-red-600 text-[14px] py-16">טעינת פרטי המשתמש נכשלה.</p>
      ) : (
        <div className="space-y-5">
          {/* Profile + actions */}
          <div className="bg-white rounded-3xl border border-[#e5e7eb] shadow-sm p-6 flex flex-col sm:flex-row gap-5 sm:items-center">
            <div className="w-16 h-16 rounded-full bg-[#EEF2FF] text-[#4338ca] flex items-center justify-center text-[20px] font-bold overflow-hidden shrink-0">
              {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : initials(u.full_name || u.email)}
            </div>
            <div className="flex-1 min-w-0 space-y-1.5 text-[13px] text-[#374151]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[17px] font-bold text-[#1e1b4b]">{u.full_name || 'ללא שם'}</span>
                {u.is_admin && (
                  <span className="inline-flex items-center gap-1 bg-[#EEF2FF] text-[#4338ca] text-[11px] font-bold px-2 py-0.5 rounded-full"><Shield size={10} /> מנהל</span>
                )}
                {u.status && u.status !== 'active' && (
                  <span className="bg-red-50 text-red-600 text-[11px] font-bold px-2 py-0.5 rounded-full">{u.status === 'deleted' ? 'נמחק' : u.status}</span>
                )}
              </div>
              <p className="flex items-center gap-2"><Mail size={13} className="text-[#9ca3af]" /><span dir="ltr">{u.email}</span></p>
              {u.phone_number && <p className="flex items-center gap-2"><Phone size={13} className="text-[#9ca3af]" /><span dir="ltr">{u.phone_number}</span></p>}
              <p className="flex items-center gap-2"><Calendar size={13} className="text-[#9ca3af]" />הצטרף ב-{formatDate(u.created_at)}</p>
            </div>
            <div className="flex sm:flex-col gap-2 shrink-0">
              <button
                onClick={() => toggleAdmin.mutate(!u.is_admin)}
                disabled={isSelf || toggleAdmin.isPending}
                title={isSelf ? 'לא ניתן לשנות את ההרשאות של עצמך' : undefined}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-semibold border border-[#e5e7eb] text-[#374151] bg-white hover:bg-[#F8FAFF] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {toggleAdmin.isPending ? <Loader2 size={13} className="animate-spin" /> : <Shield size={13} />}
                {u.is_admin ? 'הסר הרשאת מנהל' : 'הפוך למנהל'}
              </button>
              <button
                onClick={() => { if (window.confirm(`למחוק את ${u.full_name || u.email}? החשבון יסומן כמחוק.`)) remove.mutate() }}
                disabled={isSelf || remove.isPending || u.status === 'deleted'}
                title={isSelf ? 'לא ניתן למחוק את עצמך' : undefined}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-semibold border border-red-100 text-red-500 bg-white hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {remove.isPending ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                מחק משתמש
              </button>
            </div>
          </div>
          {actionError && <p className="text-red-600 text-[13px]">{actionError}</p>}

          {/* Statistics */}
          {st && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ['סה״כ הוצאות', formatILS(st.total_spent)],
                ['סה״כ תרומות', formatILS(st.total_donations)],
                ['שירותים שנרכשו', st.services_purchased],
                ['מאמרים', st.articles_written],
              ].map(([label, value]) => (
                <div key={label as string} className="bg-white rounded-2xl border border-[#e5e7eb] px-4 py-3 shadow-sm">
                  <p className="text-[20px] font-black text-[#1e1b4b]">{value}</p>
                  <p className="text-[12px] text-[#6b7280]">{label}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Section title="שירותים שנרכשו" count={data.purchased_services.length}>
              {data.purchased_services.map(p => (
                <Row key={p.id} main={p.payment_plans?.title ?? 'שירות'} sub={formatDate(p.paid_at)}
                  side={p.payment_plans ? formatILS(p.payment_plans.amount) : undefined} />
              ))}
            </Section>
            <Section title="תרומות" count={data.donations.length}>
              {data.donations.map(d => (
                <Row key={d.id} main={formatILS(d.amount)}
                  sub={`${d.is_monthly ? 'חודשית' : 'חד-פעמית'} · ${formatDate(d.paid_at ?? d.created_at)}`}
                  side={<span className={d.is_paid ? 'text-green-600' : 'text-[#9ca3af]'}>{d.is_paid ? 'שולם' : 'לא שולם'}</span>} />
              ))}
            </Section>
            <Section title="תשלומים" count={data.payments.length}>
              {data.payments.map(p => (
                <Row key={p.id} main={formatILS(p.amount)} sub={`${p.provider} · ${formatDate(p.created_at)}`} side={p.status} />
              ))}
            </Section>
            <Section title="בקשות התנדבות" count={data.volunteer_applications.length}>
              {data.volunteer_applications.map(v => (
                <Row key={v.id} main={v.profession || 'מתנדב'}
                  sub={[...(v.volunteer_interests ?? []), formatDate(v.created_at)].join(' · ')} side={v.status} />
              ))}
            </Section>
            <Section title="מאמרים" count={data.articles.length}>
              {data.articles.map(a => (
                <Row key={a.id} main={a.title} sub={formatDate(a.created_at)} />
              ))}
            </Section>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
