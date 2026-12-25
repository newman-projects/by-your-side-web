import { useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Shield, Trash2, Mail, Phone, Calendar } from 'lucide-react'
import AdminShell from '../../components/admin/AdminShell'
import Loading from '../../components/ui/Loading'
import { CountUp } from '../../components/ui/motion'
import { adminApi } from '../../api/admin'
import { useAuth } from '../../context/AuthContext'
import { formatILS } from './AdminDashboard'
import { formatDate, initials } from './AdminUsers'

function Section({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <section>
      <div className="flex items-baseline justify-between pb-2.5 border-b-2 border-ink">
        <h3 className="h3">{title}</h3>
        <span className="meta ltr">{count}</span>
      </div>
      {count === 0 ? <p className="meta py-5">אין רשומות</p> : children}
    </section>
  )
}

function Row({ main, sub, side }: { main: ReactNode; sub?: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3.5 border-b border-line">
      <div className="flex-1 min-w-0">
        <p className="font-semibold truncate">{main}</p>
        {sub && <p className="meta mt-0.5">{sub}</p>}
      </div>
      {side && <div className="shrink-0 text-[.9rem] font-semibold">{side}</div>}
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
        <Loading />
      ) : isError || !data || !u ? (
        <p className="error-box" role="alert">טעינת פרטי המשתמש נכשלה.</p>
      ) : (
        <div className="space-y-8">
          {/* Profile + actions */}
          <div className="panel flex flex-col sm:flex-row gap-5 sm:items-center" data-no-reveal>
            <div className="w-20 h-20 rounded-full bg-navy text-white flex items-center justify-center font-[family-name:var(--font-display)] font-semibold text-[1.6rem] overflow-hidden shrink-0">
              {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : initials(u.full_name || u.email)}
            </div>
            <div className="flex-1 min-w-0 space-y-1.5 text-[.95rem]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="h3">{u.full_name || 'ללא שם'}</span>
                {u.is_admin && <span className="tag tag-brand"><Shield size={11} />מנהל</span>}
                {u.status && u.status !== 'active' && <span className="tag tag-red">{u.status === 'deleted' ? 'נמחק' : u.status}</span>}
              </div>
              <p className="flex items-center gap-2 text-muted"><Mail size={14} /><span className="ltr">{u.email}</span></p>
              {u.phone_number && <p className="flex items-center gap-2 text-muted"><Phone size={14} /><span className="ltr">{u.phone_number}</span></p>}
              <p className="flex items-center gap-2 text-muted"><Calendar size={14} />הצטרף ב-{formatDate(u.created_at)}</p>
            </div>
            <div className="flex sm:flex-col gap-2 shrink-0">
              <button
                onClick={() => toggleAdmin.mutate(!u.is_admin)}
                disabled={isSelf || toggleAdmin.isPending}
                title={isSelf ? 'לא ניתן לשנות את ההרשאות של עצמך' : undefined}
                className="btn btn-secondary btn-sm"
              >
                {toggleAdmin.isPending ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
                {u.is_admin ? 'הסרת הרשאת מנהל' : 'מינוי למנהל'}
              </button>
              <button
                onClick={() => { if (window.confirm(`למחוק את ${u.full_name || u.email}? החשבון יסומן כמחוק.`)) remove.mutate() }}
                disabled={isSelf || remove.isPending || u.status === 'deleted'}
                title={isSelf ? 'לא ניתן למחוק את עצמך' : undefined}
                className="btn btn-danger btn-sm"
              >
                {remove.isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                מחיקת משתמש
              </button>
            </div>
          </div>
          {actionError && <p className="error-box" role="alert">{actionError}</p>}

          {/* Statistics */}
          {st && (
            <div className="stats">
              {[
                ['סה״כ הוצאות', formatILS(st.total_spent)],
                ['סה״כ תרומות', formatILS(st.total_donations)],
                ['שירותים שנרכשו', st.services_purchased],
                ['מאמרים', st.articles_written],
              ].map(([label, value]) => (
                <div key={label as string} className="stat">
                  <div className="v"><CountUp value={String(value)} /></div>
                  <div className="l">{label}</div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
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
                  side={<span className={`tag ${d.is_paid ? 'tag-green' : ''}`}>{d.is_paid ? 'שולם' : 'לא שולם'}</span>} />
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
