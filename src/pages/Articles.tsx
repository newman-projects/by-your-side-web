import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, Plus, X, ImagePlus, Loader2 } from 'lucide-react'
import { articlesApi } from '../api/articles'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/ui/Loading'
import Modal from '../components/ui/Modal'
import { Photo } from '../components/ui/motion'
import { PageHead, EmptyState, formatDateHe } from '../components/ui/page'

// ── New Article Modal ────────────────────────────────────────────────────────

function NewArticleModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [content, setContent] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const qc = useQueryClient()

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setError('סוג קובץ לא נתמך. השתמשו ב-JPG, PNG או WebP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('הקובץ גדול מדי. גודל מקסימלי: 5MB.')
      return
    }
    setError('')
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    setImage(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) { setError('כותרת היא שדה חובה.'); return }
    if (!subtitle.trim()) { setError('כותרת משנה היא שדה חובה.'); return }
    if (!content.trim()) { setError('תוכן המאמר הוא שדה חובה.'); return }

    setLoading(true)
    setError('')
    try {
      await articlesApi.create({ title: title.trim(), subtitle: subtitle.trim(), content: content.trim(), image })
      await qc.invalidateQueries({ queryKey: ['articles'] })
      onClose()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'שגיאה ביצירת המאמר'
      if (msg.includes('401') || msg.includes('Unauthorized'))
        setError('פג תוקף ההתחברות. התחברו מחדש ונסו שוב.')
      else if (msg.includes('500'))
        setError('שגיאת שרת פנימית. נסו שוב מאוחר יותר.')
      else
        setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="מאמר חדש" size="lg">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div><label className="label" htmlFor="na-title">כותרת</label>
          <input id="na-title" type="text" placeholder="כותרת המאמר" value={title} onChange={e => setTitle(e.target.value)} disabled={loading} className="input" /></div>
        <div><label className="label" htmlFor="na-sub">כותרת משנה</label>
          <input id="na-sub" type="text" placeholder="תיאור קצר של המאמר" value={subtitle} onChange={e => setSubtitle(e.target.value)} disabled={loading} className="input" /></div>
        <div><label className="label" htmlFor="na-content">תוכן</label>
          <textarea id="na-content" placeholder="כתבו את תוכן המאמר כאן…" value={content} onChange={e => setContent(e.target.value)} disabled={loading} rows={10} className="input resize-y leading-relaxed" /></div>
        <div>
          <p className="label">תמונה <span className="text-muted font-normal">(לא חובה)</span></p>
          {preview ? (
            <div className="relative rounded-lg overflow-hidden border border-line">
              <img src={preview} alt="תצוגה מקדימה" className="w-full h-52 object-cover" />
              <button type="button" onClick={removeImage} aria-label="הסרת תמונה" className="absolute top-2 left-2 bg-elevated rounded-full p-1.5 text-muted hover:text-danger shadow"><X size={16} /></button>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={loading}
              className="w-full h-36 border-2 border-dashed border-line-strong rounded-lg flex flex-col items-center justify-center gap-1.5 text-muted hover:border-brand hover:text-brand transition-colors">
              <ImagePlus size={26} /><span className="font-semibold text-[.9rem]">העלאת תמונה</span><span className="meta">JPG, PNG, WebP · עד 5MB</span>
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleImage} />
        </div>
        {error && <p className="error-box" role="alert">{error}</p>}
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={onClose} disabled={loading} className="btn btn-secondary">ביטול</button>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading && <Loader2 size={15} className="animate-spin" />}{loading ? 'מפרסם…' : 'פרסום מאמר'}</button>
        </div>
      </form>
    </Modal>
  )
}

// ── Articles Page ────────────────────────────────────────────────────────────
export default function Articles() {
  const [search, setSearch] = useState('')
  const [showNew, setShowNew] = useState(false)
  const { isAdmin } = useAuth()
  const { data: articles, isLoading } = useQuery({ queryKey: ['articles'], queryFn: articlesApi.list })
  const q = search.toLowerCase()
  const filtered = articles?.filter(a => a.title.toLowerCase().includes(q) || (a.subtitle?.toLowerCase().includes(q) ?? false))
  const [lead, ...rest] = filtered ?? []

  return (
    <div>
      <PageHead eyebrow="מאמרים" title="ידע שכדאי שיהיה לכם" lead="נכתבים על ידי אנשי המקצוע שלנו — בלי ז׳רגון ובלי הבטחות.">
        <div className="flex gap-3 mt-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input type="search" aria-label="חיפוש מאמרים" placeholder="חיפוש מאמרים…" value={search} onChange={e => setSearch(e.target.value)} className="input !pr-10" />
          </div>
          {isAdmin && <button onClick={() => setShowNew(true)} className="btn btn-primary shrink-0"><Plus size={16} />מאמר חדש</button>}
        </div>
      </PageHead>

      <section className="section !pt-10">
        <div className="wrap">
          {isLoading ? <Loading /> : lead ? (
            <>
              <p className="meta mb-6">{filtered!.length} מאמרים</p>
              <Link to={`/articles/${lead.id}`} className="group grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-8 items-center pb-10 border-b border-line">
                <Photo src={lead.image_url} alt={lead.title} style={{ height: 380 }} className="transition-transform duration-500 group-hover:scale-[.985]" />
                <div>
                  <span className="tag tag-brand">מאמר מוביל</span>
                  <p className="meta mt-4">{formatDateHe(lead.created_at)}</p>
                  <h2 className="h2 mt-2 group-hover:text-brand transition-colors">{lead.title}</h2>
                  {lead.subtitle && <p className="text-muted mt-3">{lead.subtitle}</p>}
                  <span className="link inline-block mt-5">לקריאה</span>
                </div>
              </Link>
              <div>
                {rest.map((a, i) => (
                  <Link key={a.id} to={`/articles/${a.id}`} className="index-row md:!grid-cols-[56px_120px_1fr_auto] items-center">
                    <span className="n">{String(i + 2).padStart(2, '0')}</span>
                    <div className="hidden md:block h-20 rounded-md overflow-hidden">{a.image_url ? <img src={a.image_url} alt="" className="w-full h-full object-cover" loading="lazy" /> : <Photo style={{ height: '100%' }} variant={i % 3} />}</div>
                    <div><p className="meta">{formatDateHe(a.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}</p><h3 className="h3 mt-1">{a.title}</h3>{a.subtitle && <p className="text-muted text-[.95rem] line-clamp-1">{a.subtitle}</p>}</div>
                    <span className="go">←</span>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <EmptyState title={search ? 'לא נמצאו מאמרים' : 'מאמרים יתווספו בקרוב'} text={search ? 'נסו מילות חיפוש אחרות.' : 'חזרו לכאן בקרוב.'}
              action={isAdmin && !search ? <button onClick={() => setShowNew(true)} className="btn btn-primary"><Plus size={16} />פרסום המאמר הראשון</button> : undefined} />
          )}
        </div>
      </section>
      {showNew && <NewArticleModal onClose={() => setShowNew(false)} />}
    </div>
  )
}
