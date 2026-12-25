import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, RefreshCw, ExternalLink, Loader2, ChevronLeft } from 'lucide-react'
import { grantsApi, type Grant, type UpdateGrantBody } from '../api/grants'
import { useAuth } from '../context/AuthContext'
import AdminShell from '../components/admin/AdminShell'
import Modal from '../components/ui/Modal'
import Loading from '../components/ui/Loading'
import { CountUp } from '../components/ui/motion'
import { Donut } from '../components/ui/charts'
import { EmptyState } from '../components/ui/page'

const STATUS_LABELS: Record<Grant['status'], string> = {
  new: 'חדש',
  low_score: 'ציון נמוך',
  reviewing: 'בבדיקה',
  approved: 'מאושר',
  submitted: 'הוגש',
  rejected: 'נדחה',
  expired: 'פג תוקף',
}

const STATUS_TAG: Record<Grant['status'], string> = {
  new: 'tag-brand',
  low_score: '',
  reviewing: 'tag-warm',
  approved: 'tag-green',
  submitted: 'tag-ink',
  rejected: 'tag-red',
  expired: '',
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 80 ? 'var(--color-success)' : score >= 60 ? 'var(--color-warm)' : 'var(--color-faint)'
  return (
    <span className="inline-flex items-center gap-2 min-w-[88px]" title={`ציון רלוונטיות ${score}`}>
      <span className="flex-1 h-1.5 rounded-full bg-interactive overflow-hidden"><span className="block h-full rounded-full" style={{ width: `${Math.min(score, 100)}%`, background: color }} /></span>
      <b className="ltr text-[.85rem] tabular">{score}</b>
    </span>
  )
}

const fmtDate = (d?: string | null) => d ? new Date(d).toLocaleDateString('he-IL') : '—'

function GrantModal({ grant, onClose }: { grant: Grant; onClose: () => void }) {
  const qc = useQueryClient()
  const [status, setStatus] = useState<Grant['status']>(grant.status)
  const [notes, setNotes] = useState(grant.notes ?? '')
  const [draft, setDraft] = useState(grant.draft ?? '')
  const [saved, setSaved] = useState(false)

  const { mutate: save, isPending } = useMutation({
    mutationFn: (body: UpdateGrantBody) => grantsApi.update(grant.id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['grants'] })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    },
  })

  return (
    <Modal open onClose={onClose} title={grant.title} size="lg">
      <div className="space-y-5">
        {grant.funder && <p className="text-muted -mt-2">{grant.funder}</p>}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-line text-[.9rem]">
          <div><dt className="meta">ציון</dt><dd className="mt-1"><ScoreBadge score={grant.relevance_score} /></dd></div>
          <div><dt className="meta">סכום</dt><dd className="mt-1 font-semibold">{grant.amount_text || '—'}</dd></div>
          <div><dt className="meta">מועד אחרון</dt><dd className="mt-1 font-semibold">{fmtDate(grant.deadline)}</dd></div>
          <div><dt className="meta">אזור</dt><dd className="mt-1 font-semibold">{grant.geography || '—'}</dd></div>
        </dl>

        {grant.focus_areas?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">{grant.focus_areas.map(a => <span key={a} className="tag">{a}</span>)}</div>
        )}

        {grant.score_reason && (
          <div className="panel-quiet text-[.95rem]"><p className="font-semibold text-brand mb-1">סיבת הציון</p><p>{grant.score_reason}</p></div>
        )}

        <div><label className="label" htmlFor="g-status">סטטוס</label>
          <select id="g-status" value={status} onChange={e => setStatus(e.target.value as Grant['status'])} className="input">
            {(Object.keys(STATUS_LABELS) as Grant['status'][]).map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select></div>

        <div><label className="label" htmlFor="g-notes">הערות</label>
          <textarea id="g-notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="input resize-none" placeholder="הוספת הערות…" /></div>

        <div><label className="label" htmlFor="g-draft">טיוטת בקשה (AI)</label>
          <textarea id="g-draft" value={draft} onChange={e => setDraft(e.target.value)} rows={10} className="input resize-y text-[.9rem] leading-relaxed" placeholder="טיוטה תיווצר אוטומטית בסריקה הבאה…" dir="auto" /></div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex gap-4">
            {grant.url && <a href={grant.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5"><ExternalLink size={14} />מקור</a>}
            {grant.apply_url && <a href={grant.apply_url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5"><ExternalLink size={14} />להגשה</a>}
          </div>
          <button onClick={() => save({ status, notes: notes || undefined, draft: draft || undefined })} disabled={isPending} className={`btn ${saved ? 'btn-green' : 'btn-primary'}`}>
            {isPending && <Loader2 size={16} className="animate-spin" />}{saved ? 'נשמר' : 'שמירת שינויים'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function AdminGrants() {
  const { isAdmin } = useAuth()
  const qc = useQueryClient()

  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Grant | null>(null)

  const { data: grants = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['grants', statusFilter],
    queryFn: () => grantsApi.list({ status: statusFilter || undefined, limit: 1000 }),
    enabled: isAdmin,
  })

  const { mutate: triggerScan, isPending: scanning } = useMutation({
    mutationFn: grantsApi.scan,
    onSuccess: () => {
      setTimeout(() => qc.invalidateQueries({ queryKey: ['grants'] }), 3000)
    },
  })

  const q = search.toLowerCase()
  const filtered = grants.filter(g => !search || g.title.toLowerCase().includes(q) || (g.funder ?? '').toLowerCase().includes(q))

  const count = (s: Grant['status']) => grants.filter(g => g.status === s).length
  const stats = [
    ['סה״כ', grants.length],
    ['חדשים', count('new')],
    ['בבדיקה', count('reviewing')],
    ['הוגשו', count('submitted')],
  ] as const
  const byStatus = (Object.keys(STATUS_LABELS) as Grant['status'][]).map(s => [STATUS_LABELS[s], count(s)] as const).filter(([, n]) => n > 0)

  return (
    <AdminShell title="מענקים" subtitle="מענקים שנמצאו בסריקה היומית — סטטוס, הערות וטיוטות בקשה" backTo="/admin"
      actions={
        <button onClick={() => triggerScan()} disabled={scanning} className="btn btn-primary">
          {scanning ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}{scanning ? 'סורק…' : 'סריקה ידנית'}
        </button>
      }>
      <div className="grid grid-cols-1 xl:grid-cols-[8fr_4fr] gap-6 mb-8">
        <div className="stats !mt-0 self-start">
          {stats.map(([l, v]) => <div key={l} className="stat"><div className="v"><CountUp value={String(v)} /></div><div className="l">{l}</div></div>)}
        </div>
        {byStatus.length > 0 && (
          <div className="panel"><h3 className="h3 mb-3">לפי סטטוס</h3><Donut values={byStatus.map(([, n]) => n)} labels={byStatus.map(([l]) => l)} center={String(grants.length)} sub="מענקים" size={130} /></div>
        )}
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <input type="search" aria-label="חיפוש מענקים" placeholder="חיפוש לפי שם או גוף מממן…" value={search} onChange={e => setSearch(e.target.value)} className="input !pr-10" />
        </div>
        <select aria-label="סינון לפי סטטוס" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input !w-auto">
          <option value="">כל הסטטוסים</option>
          {(Object.entries(STATUS_LABELS) as [Grant['status'], string][]).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {isLoading ? <Loading /> : isError ? (
        <div role="alert" className="panel text-center">
          <h3 className="h3 mb-2">לא הצלחנו לטעון את המענקים</h3>
          <p className="text-muted mb-4 ltr">{(error as Error)?.message}</p>
          <button onClick={() => refetch()} className="btn btn-primary"><RefreshCw size={16} />נסו שוב</button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title="לא נמצאו מענקים" text="הפעילו סריקה ידנית כדי למצוא מענקים חדשים." />
      ) : (
        <div className="overflow-x-auto">
          <table className="table min-w-[760px]">
            <thead><tr><th>מענק</th><th>סכום</th><th>מועד אחרון</th><th>ציון</th><th>סטטוס</th><th /></tr></thead>
            <tbody>
              {filtered.map(g => (
                <tr key={g.id} onClick={() => setSelected(g)} className="cursor-pointer">
                  <td><button type="button" onClick={() => setSelected(g)} className="text-right"><b className="block hover:text-brand">{g.title}</b>{g.funder && <span className="meta">{g.funder}</span>}</button></td>
                  <td className="whitespace-nowrap">{g.amount_text || '—'}</td>
                  <td className="whitespace-nowrap">{fmtDate(g.deadline)}</td>
                  <td><ScoreBadge score={g.relevance_score} /></td>
                  <td><span className={`tag ${STATUS_TAG[g.status]}`}>{STATUS_LABELS[g.status]}</span></td>
                  <td className="end text-faint"><ChevronLeft size={18} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && <GrantModal grant={selected} onClose={() => setSelected(null)} />}
    </AdminShell>
  )
}
