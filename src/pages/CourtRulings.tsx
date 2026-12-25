import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, ExternalLink, RefreshCw, Play, ChevronLeft, ChevronRight } from 'lucide-react'
import Modal from '../components/ui/Modal'
import Loading from '../components/ui/Loading'
import { PageHead, EmptyState } from '../components/ui/page'
import { useAuth } from '../context/AuthContext'
import { courtRulingsApi, type CourtRuling } from '../api/courtRulings'

const PAGE_SIZE = 20

export default function CourtRulings() {
  const { isAdmin, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [rulings, setRulings] = useState<CourtRuling[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [triggerOpen, setTriggerOpen] = useState(false)
  const [dateFrom, setDateFrom] = useState('')  // YYYY-MM-DD (native date input value)
  const [dateTo, setDateTo] = useState('')
  const [dateError, setDateError] = useState('')
  const [triggering, setTriggering] = useState(false)
  const [triggerMsg, setTriggerMsg] = useState<{ text: string; ok: boolean } | null>(null)

  useEffect(() => {
    if (!authLoading && !isAdmin) navigate('/')
  }, [authLoading, isAdmin, navigate])

  const fetchRulings = useCallback(async (p: number) => {
    setLoading(true)
    setError(null)
    try {
      const res = await courtRulingsApi.list(p * PAGE_SIZE, PAGE_SIZE)
      setRulings(res.items)
      setTotal(res.total)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'שגיאה בטעינת הפסיקות')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) fetchRulings(page)
  }, [isAdmin, page, fetchRulings])

  // Convert YYYY-MM-DD → DD/MM/YYYY for the backend
  const toILDate = (iso: string) => {
    if (!iso) return ''
    const [y, m, d] = iso.split('-')
    return `${d}/${m}/${y}`
  }

  const validateDates = (): string => {
    if (dateFrom && dateTo && dateFrom > dateTo)
      return 'תאריך ההתחלה חייב להיות לפני תאריך הסיום'
    const today = new Date().toISOString().slice(0, 10)
    if (dateFrom && dateFrom > today)
      return 'תאריך ההתחלה לא יכול להיות בעתיד'
    if (dateTo && dateTo > today)
      return 'תאריך הסיום לא יכול להיות בעתיד'
    return ''
  }

  const handleTrigger = async () => {
    const err = validateDates()
    if (err) { setDateError(err); return }
    setDateError('')
    setTriggering(true)
    setTriggerMsg(null)
    try {
      const req: { date_from?: string; date_to?: string } = {}
      if (dateFrom) req.date_from = toILDate(dateFrom)
      if (dateTo)   req.date_to   = toILDate(dateTo)
      await courtRulingsApi.trigger(req)
      setTriggerMsg({ text: 'האיסוף הופעל בהצלחה. הפסיקות יופיעו בטבלה לאחר כמה דקות.', ok: true })
      setTriggerOpen(false)
      setDateFrom('')
      setDateTo('')
    } catch (e: unknown) {
      const raw = e instanceof Error ? e.message : 'שגיאה לא ידועה'
      let friendly = raw
      if (raw.includes('N8N_WEBHOOK_URL') || raw.includes('not configured'))
        friendly = 'שגיאת תצורה: כתובת ה-webhook של n8n אינה מוגדרת. פנה למנהל המערכת.'
      else if (raw.includes('Failed to trigger'))
        friendly = 'לא ניתן להתחבר לשרות n8n. ייתכן שהשרת לא זמין — נסו שוב מאוחר יותר.'
      else if (raw.includes('403') || raw.includes('Forbidden'))
        friendly = 'שגיאת הרשאה: הגישה נדחתה. ייתכן שפג תוקף ההתחברות שלך.'
      else if (raw.includes('500'))
        friendly = 'שגיאת שרת פנימית. נסו שוב, ואם הבעיה נמשכת פנו לתמיכה.'
      setTriggerMsg({ text: friendly, ok: false })
    } finally {
      setTriggering(false)
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const closeTrigger = () => { setTriggerOpen(false); setDateError('') }

  if (authLoading) return <Loading fullScreen />
  if (!isAdmin) return null

  return (
    <div>
      <PageHead eyebrow="פסיקה · מנהלים" title="פסיקות בית המשפט לענייני משפחה" compact
        lead={total > 0 ? `${total.toLocaleString('he-IL')} פסיקות במאגר. נאספות אוטומטית מאתר הרשות השופטת.` : 'עדיין אין פסיקות במאגר.'}>
        <div className="flex gap-3 mt-5">
          <button onClick={() => fetchRulings(page)} className="btn btn-secondary btn-sm"><RefreshCw size={14} />רענון</button>
          <button onClick={() => { setTriggerOpen(true); setTriggerMsg(null) }} className="btn btn-primary btn-sm"><Play size={14} />הפעלת איסוף</button>
        </div>
      </PageHead>

      <section className="section !pt-8">
        <div className="wrap">
          {triggerMsg && (
            <p role="status" className={`mb-6 rounded-lg px-4 py-3 text-[.9rem] border ${triggerMsg.ok ? 'bg-success-soft text-success border-[#cfe3b4]' : 'error-box'}`}>{triggerMsg.text}</p>
          )}

          {error && (
            <div className="error-box mb-6" role="alert">
              <b className="block">שגיאה בטעינת הפסיקות</b>{error}
              <button onClick={() => fetchRulings(page)} className="block underline mt-1.5">ניסיון נוסף</button>
            </div>
          )}

          {loading && (
            <div className="rule-top" aria-busy="true">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="py-6 border-b border-line animate-pulse">
                  <div className="h-5 bg-interactive rounded w-2/3 mb-3" /><div className="h-4 bg-interactive rounded w-1/3 mb-4" /><div className="h-12 bg-surface rounded" />
                </div>
              ))}
            </div>
          )}

          {!loading && !error && rulings.length === 0 && (
            <EmptyState title="אין פסיקות עדיין" text="לחצו על ״הפעלת איסוף״ כדי לאסוף פסיקות." />
          )}

          {!loading && rulings.length > 0 && (
            <div className="rule-top">{rulings.map(r => <RulingRow key={r.id} ruling={r} />)}</div>
          )}

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-4 mt-10" aria-label="עמודים">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn btn-secondary btn-sm"><ChevronRight size={14} />הקודם</button>
              <span className="meta">עמוד <span className="ltr">{page + 1}</span> מתוך <span className="ltr">{totalPages}</span></span>
              <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="btn btn-secondary btn-sm">הבא<ChevronLeft size={14} /></button>
            </nav>
          )}
        </div>
      </section>

      <Modal open={triggerOpen} onClose={closeTrigger} title="הפעלת איסוף פסיקות" size="sm">
        <p className="text-muted text-[.95rem]">השאירו ריק לשנה האחרונה, או בחרו טווח תאריכים.</p>
        <div className="space-y-4 mt-5">
          <div><label className="label" htmlFor="cr-from">מתאריך</label>
            <input id="cr-from" type="date" value={dateFrom} max={dateTo || new Date().toISOString().slice(0, 10)} onChange={e => { setDateFrom(e.target.value); setDateError('') }} className="input" dir="ltr" /></div>
          <div><label className="label" htmlFor="cr-to">עד תאריך</label>
            <input id="cr-to" type="date" value={dateTo} min={dateFrom || undefined} max={new Date().toISOString().slice(0, 10)} onChange={e => { setDateTo(e.target.value); setDateError('') }} className="input" dir="ltr" /></div>
        </div>
        {dateError && <p className="error-box mt-4" role="alert">{dateError}</p>}
        {(dateFrom || dateTo) && !dateError && (
          <p className="meta mt-3 text-center">{dateFrom && dateTo ? `טווח: ${toILDate(dateFrom)} – ${toILDate(dateTo)}` : dateFrom ? `מתאריך: ${toILDate(dateFrom)}` : `עד תאריך: ${toILDate(dateTo)}`}</p>
        )}
        <div className="flex gap-3 justify-end mt-6">
          <button onClick={closeTrigger} className="btn btn-secondary">ביטול</button>
          <button onClick={handleTrigger} disabled={triggering} className="btn btn-primary">{triggering ? 'מפעיל…' : 'הפעלה'}</button>
        </div>
      </Modal>
    </div>
  )
}

function RulingRow({ ruling }: { ruling: CourtRuling }) {
  const [expanded, setExpanded] = useState(false)
  const formattedDate = ruling.created_at
    ? new Date(ruling.created_at).toLocaleDateString('he-IL', { year: 'numeric', month: 'long', day: 'numeric' })
    : null

  return (
    <article className="grid grid-cols-1 md:grid-cols-[8fr_4fr] gap-4 md:gap-10 py-7 border-b border-line">
      <div>
        {ruling.api_limit_reached && <span className="tag tag-warm mb-2.5">נאסף חלקית — מגבלת API</span>}
        <h2 className="h3">{ruling.title}</h2>
        {ruling.subtitle && <p className="text-muted mt-1">{ruling.subtitle}</p>}
        {ruling.quick_summary && (
          <div className="mt-3">
            <p className={`text-[.95rem] leading-relaxed whitespace-pre-line ${expanded ? '' : 'line-clamp-3'}`}>{ruling.quick_summary}</p>
            {ruling.quick_summary.length > 200 && (
              <button onClick={() => setExpanded(e => !e)} className="link text-[.9rem] mt-1.5" aria-expanded={expanded}>{expanded ? 'הצגת פחות' : 'קריאת הסיכום המלא'}</button>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2.5 text-[.9rem]">
        {ruling.case_number && <div className="flex justify-between gap-3"><span className="text-muted">תיק</span><span className="ltr font-semibold">{ruling.case_number}</span></div>}
        {ruling.judges && <div className="flex justify-between gap-3"><span className="text-muted">שופט/ת</span><span className="text-left">{ruling.judges}</span></div>}
        {(ruling.case_date || formattedDate) && <div className="flex justify-between gap-3"><span className="text-muted">תאריך</span><span>{ruling.case_date || formattedDate}</span></div>}
        <div className="flex flex-wrap gap-2 mt-2">
          {ruling.download_url && <a href={ruling.download_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm"><Download size={14} />הורדה</a>}
          {ruling.gov_url && <a href={ruling.gov_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={14} />באתר הממשלה</a>}
        </div>
      </div>
    </article>
  )
}
