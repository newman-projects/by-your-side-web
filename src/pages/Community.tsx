import { useState, useRef, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, Plus, X, ImagePlus, Loader2, ExternalLink } from 'lucide-react'
import { communityApi } from '../api/community'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/ui/Loading'
import Modal from '../components/ui/Modal'
import { Photo } from '../components/ui/motion'
import { PageHead, EmptyState } from '../components/ui/page'

type Tab = 'webinars' | 'legal'

const CATEGORY_OPTIONS = [
  { value: 'family_law', label: 'דיני משפחה' },
  { value: 'divorce', label: 'גירושין' },
  { value: 'custody', label: 'משמורת' },
  { value: 'property', label: 'רכוש' },
  { value: 'alimony', label: 'מזונות' },
  { value: 'domestic_violence', label: 'אלימות במשפחה' },
  { value: 'parental_rights', label: 'זכויות הורים' },
  { value: 'other', label: 'אחר' },
]
const categoryLabel = (v: string) => CATEGORY_OPTIONS.find(c => c.value === v)?.label ?? v

// ── Image upload helpers ─────────────────────────────────────────────────────

function useImageUpload() {
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>, setError: (s: string) => void) => {
    const file = e.target.files?.[0]
    if (!file) return
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) { setError('סוג קובץ לא נתמך. השתמשו ב-JPG, PNG או WebP.'); return }
    if (file.size > 5 * 1024 * 1024) { setError('הקובץ גדול מדי. גודל מקסימלי: 5MB.'); return }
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

  return { image, preview, fileRef, handleImage, removeImage }
}

function ImageUploadField({ preview, onPickFile, onRemove, loading }: {
  preview: string | null; onPickFile: () => void; onRemove: () => void; loading: boolean
}) {
  return (
    <div>
      <p className="label">תמונה <span className="text-muted font-normal">(לא חובה)</span></p>
      {preview ? (
        <div className="relative rounded-lg overflow-hidden border border-line">
          <img src={preview} alt="תצוגה מקדימה" className="w-full h-48 object-cover" />
          <button type="button" onClick={onRemove} aria-label="הסרת תמונה" className="absolute top-2 left-2 bg-elevated rounded-full p-1.5 text-muted hover:text-danger shadow"><X size={16} /></button>
        </div>
      ) : (
        <button type="button" onClick={onPickFile} disabled={loading}
          className="w-full h-32 border-2 border-dashed border-line-strong rounded-lg flex flex-col items-center justify-center gap-1.5 text-muted hover:border-brand hover:text-brand transition-colors">
          <ImagePlus size={24} /><span className="font-semibold text-[.9rem]">העלאת תמונה</span><span className="meta">JPG, PNG, WebP · עד 5MB</span>
        </button>
      )}
    </div>
  )
}

function Field({ id, label, children }: { id: string; label: ReactNode; children: ReactNode }) {
  return <div><label className="label" htmlFor={id}>{label}</label>{children}</div>
}

function FormActions({ loading, onClose, label, busy }: { loading: boolean; onClose: () => void; label: string; busy: string }) {
  return (
    <div className="flex gap-3 justify-end pt-1">
      <button type="button" onClick={onClose} disabled={loading} className="btn btn-secondary">ביטול</button>
      <button type="submit" disabled={loading} className="btn btn-primary">{loading && <Loader2 size={15} className="animate-spin" />}{loading ? busy : label}</button>
    </div>
  )
}

// ── New Webinar Modal ────────────────────────────────────────────────────────

function NewWebinarModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('10:00')
  const [duration, setDuration] = useState(60)
  const [isActive, setIsActive] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { image, preview, fileRef, handleImage, removeImage } = useImageUpload()
  const qc = useQueryClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) { setError('כותרת היא שדה חובה.'); return }
    if (!description.trim()) { setError('תיאור הוא שדה חובה.'); return }
    if (!date) { setError('תאריך הוא שדה חובה.'); return }
    if (!time) { setError('שעה היא שדה חובה.'); return }

    const scheduled_at = new Date(`${date}T${time}:00`).toISOString()

    setLoading(true)
    setError('')
    try {
      await communityApi.createWebinar({
        title: title.trim(),
        description: description.trim(),
        scheduled_at,
        duration_minutes: duration,
        is_active: isActive,
        image,
      })
      await qc.invalidateQueries({ queryKey: ['webinars-all'] })
      onClose()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'שגיאה ביצירת הווביינר'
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
    <Modal open onClose={onClose} title="ווביינר חדש" size="lg">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field id="w-title" label="כותרת"><input id="w-title" type="text" placeholder="כותרת הווביינר" value={title} onChange={e => setTitle(e.target.value)} disabled={loading} className="input" /></Field>
        <Field id="w-desc" label="תיאור"><textarea id="w-desc" placeholder="תיאור הווביינר…" value={description} onChange={e => setDescription(e.target.value)} disabled={loading} rows={4} className="input resize-y" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field id="w-date" label="תאריך"><input id="w-date" type="date" value={date} onChange={e => setDate(e.target.value)} disabled={loading} min={new Date().toISOString().split('T')[0]} className="input" dir="ltr" /></Field>
          <Field id="w-time" label="שעה"><input id="w-time" type="time" value={time} onChange={e => setTime(e.target.value)} disabled={loading} className="input" dir="ltr" /></Field>
        </div>
        <Field id="w-dur" label="משך (דקות)"><input id="w-dur" type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} disabled={loading} min={15} max={480} step={15} className="input" dir="ltr" /></Field>
        <label className="flex items-center gap-3 cursor-pointer">
          <button type="button" role="switch" aria-checked={isActive} onClick={() => setIsActive(v => !v)}
            className={`relative w-11 h-6 rounded-full transition-colors ${isActive ? 'bg-brand' : 'bg-line-strong'}`}>
            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${isActive ? 'right-0.5' : 'right-[22px]'}`} />
          </button>
          <span className="font-semibold text-[.9rem]">פעיל (גלוי למשתמשים)</span>
        </label>
        <ImageUploadField preview={preview} onPickFile={() => fileRef.current?.click()} onRemove={removeImage} loading={loading} />
        <input ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={e => handleImage(e, setError)} />
        {error && <p className="error-box" role="alert">{error}</p>}
        <FormActions loading={loading} onClose={onClose} label="יצירת ווביינר" busy="יוצר…" />
      </form>
    </Modal>
  )
}

// ── New Legal Post Modal ─────────────────────────────────────────────────────

function NewLegalPostModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('')
  const [tags, setTags] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { image, preview, fileRef, handleImage, removeImage } = useImageUpload()
  const qc = useQueryClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) { setError('כותרת היא שדה חובה.'); return }
    if (!content.trim()) { setError('תוכן הוא שדה חובה.'); return }
    if (!category) { setError('קטגוריה היא שדה חובה.'); return }

    setLoading(true)
    setError('')
    try {
      await communityApi.createLegalPost({
        title: title.trim(),
        content: content.trim(),
        category,
        subtitle: subtitle.trim() || undefined,
        tags: tags.trim() || undefined,
        image,
      })
      await qc.invalidateQueries({ queryKey: ['legal-posts'] })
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
    <Modal open onClose={onClose} title="מאמר משפטי חדש" size="lg">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field id="l-title" label="כותרת"><input id="l-title" type="text" placeholder="כותרת המאמר" value={title} onChange={e => setTitle(e.target.value)} disabled={loading} className="input" /></Field>
        <Field id="l-sub" label={<>כותרת משנה <span className="text-muted font-normal">(לא חובה)</span></>}><input id="l-sub" type="text" value={subtitle} onChange={e => setSubtitle(e.target.value)} disabled={loading} className="input" /></Field>
        <Field id="l-cat" label="קטגוריה">
          <select id="l-cat" value={category} onChange={e => setCategory(e.target.value)} disabled={loading} className="input">
            <option value="">בחרו קטגוריה</option>
            {CATEGORY_OPTIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
        <Field id="l-content" label="תוכן"><textarea id="l-content" placeholder="כתבו את תוכן המאמר כאן…" value={content} onChange={e => setContent(e.target.value)} disabled={loading} rows={10} className="input resize-y leading-relaxed" /></Field>
        <Field id="l-tags" label="תגיות (מופרדות בפסיקים)"><input id="l-tags" type="text" placeholder="גירושין, משמורת, זכויות" value={tags} onChange={e => setTags(e.target.value)} disabled={loading} className="input" /></Field>
        <ImageUploadField preview={preview} onPickFile={() => fileRef.current?.click()} onRemove={removeImage} loading={loading} />
        <input ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={e => handleImage(e, setError)} />
        {error && <p className="error-box" role="alert">{error}</p>}
        <FormActions loading={loading} onClose={onClose} label="פרסום מאמר" busy="מפרסם…" />
      </form>
    </Modal>
  )
}

// ── Rows ─────────────────────────────────────────────────────────────────────

type W = { id: string; title: string; description?: string; image_url?: string; meet_link?: string; scheduled_at: string; duration_minutes: number }

function WebinarRow({ w, first }: { w: W; first: boolean }) {
  const d = new Date(w.scheduled_at)
  const past = d.getTime() < Date.now()
  return (
    <div className="grid grid-cols-[76px_1fr] md:grid-cols-[96px_140px_1fr_auto] gap-4 md:gap-6 items-center py-6 border-b border-line" data-reveal>
      <div className="tabular">
        <div className="font-[family-name:var(--font-display)] font-semibold text-[2.25rem] leading-none">{String(d.getDate()).padStart(2, '0')}</div>
        <div className="text-[.8rem] text-muted mt-1">{d.toLocaleDateString('he-IL', { month: 'long' })}</div>
      </div>
      <div className="hidden md:block h-20 rounded-md overflow-hidden">{w.image_url ? <img src={w.image_url} alt="" loading="lazy" className="w-full h-full object-cover" /> : <Photo style={{ height: '100%' }} variant={d.getDate() % 3} />}</div>
      <div>
        <h3 className="h3">{w.title}</h3>
        <p className="meta mt-0.5"><span className="ltr">{d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}</span> · {w.duration_minutes} דקות{past ? ' · הסתיים' : ''}</p>
        {w.description && <p className="text-muted text-[.95rem] mt-1.5 line-clamp-2 max-w-[70ch]">{w.description}</p>}
      </div>
      <div className="col-span-2 md:col-span-1">
        {w.meet_link && !past && <a href={w.meet_link} target="_blank" rel="noopener noreferrer" className={`btn btn-sm ${first ? 'btn-primary' : 'btn-secondary'}`}>הצטרפות<ExternalLink size={13} /></a>}
      </div>
    </div>
  )
}

function LegalPostRow({ post, n }: { post: { id: string; title: string; subtitle?: string; category: string; image_url?: string; tags?: string[]; view_count: number }; n: number }) {
  return (
    <div className="index-row md:!grid-cols-[56px_3fr_5fr_160px]">
      <span className="n">{String(n).padStart(2, '0')}</span>
      <div><span className="tag tag-brand">{categoryLabel(post.category)}</span><h3 className="h3 mt-2">{post.title}</h3></div>
      <div>
        {post.subtitle && <p className="text-muted">{post.subtitle}</p>}
        {post.tags && post.tags.length > 0 && <p className="meta mt-1.5">{post.tags.slice(0, 3).map(t => `#${t}`).join(' ')}</p>}
      </div>
      <span className="meta md:text-left">{post.view_count > 0 ? `${post.view_count.toLocaleString('he-IL')} צפיות` : ''}</span>
    </div>
  )
}

// ── Community Page ───────────────────────────────────────────────────────────

export default function Community() {
  const [tab, setTab] = useState<Tab>('webinars')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showNewWebinar, setShowNewWebinar] = useState(false)
  const [showNewLegal, setShowNewLegal] = useState(false)
  const { isAdmin } = useAuth()

  const { data: webinars, isLoading: webinarsLoading } = useQuery({
    queryKey: ['webinars-all'],
    queryFn: () => communityApi.webinars(false),
  })
  const { data: legalPosts, isLoading: legalLoading } = useQuery({
    queryKey: ['legal-posts', category, search],
    queryFn: () => communityApi.legalPosts(category || undefined, search || undefined),
    enabled: tab === 'legal',
  })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: communityApi.categories })

  const sorted = [...(webinars ?? [])].sort((a, b) => +new Date(a.scheduled_at) - +new Date(b.scheduled_at))
  const upcoming = sorted.filter(w => +new Date(w.scheduled_at) >= Date.now())
  const past = sorted.filter(w => +new Date(w.scheduled_at) < Date.now()).reverse()

  return (
    <div>
      <PageHead eyebrow="קהילה" title="ווביינרים ומידע משפטי"
        lead="מפגשים מקוונים עם אנשי מקצוע, ומאמרים משפטיים שמסבירים את מה שקורה בבית המשפט — בשפה פשוטה." />

      <div className="sticky top-[76px] z-30 bg-canvas/90 backdrop-blur-xl border-b border-line" data-no-reveal>
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <div className="seg" role="tablist" aria-label="תוכן הקהילה">
            {([{ id: 'webinars', label: 'ווביינרים' }, { id: 'legal', label: 'מאמרים משפטיים' }] as const).map(t => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          {isAdmin && (tab === 'webinars'
            ? <button onClick={() => setShowNewWebinar(true)} className="btn btn-primary btn-sm"><Plus size={15} />ווביינר חדש</button>
            : <button onClick={() => setShowNewLegal(true)} className="btn btn-primary btn-sm"><Plus size={15} />מאמר חדש</button>)}
        </div>
      </div>

      <section className="section !pt-10">
        <div className="wrap">
          {tab === 'webinars' && (webinarsLoading ? <Loading /> : sorted.length > 0 ? (
            <>
              <h2 className="h2 mb-2">מפגשים קרובים</h2>
              {upcoming.length > 0
                ? <div className="rule-top mt-4">{upcoming.map((w, i) => <WebinarRow key={w.id} w={w} first={i === 0} />)}</div>
                : <p className="text-muted mt-3">אין מפגשים מתוכננים כרגע. מפגשים חדשים יפורסמו כאן.</p>}
              {past.length > 0 && (
                <>
                  <h2 className="h2 mt-16 mb-2">מפגשים קודמים</h2>
                  <div className="rule-top mt-4 opacity-80">{past.slice(0, 6).map(w => <WebinarRow key={w.id} w={w} first={false} />)}</div>
                </>
              )}
            </>
          ) : (
            <EmptyState title="אין ווביינרים קרובים" text="בקרוב יתווספו מפגשים חדשים."
              action={isAdmin ? <button onClick={() => setShowNewWebinar(true)} className="btn btn-primary"><Plus size={16} />יצירת ווביינר ראשון</button> : undefined} />
          ))}

          {tab === 'legal' && (
            <>
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <div className="relative flex-1">
                  <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" />
                  <input type="search" aria-label="חיפוש מאמרים משפטיים" placeholder="חיפוש…" value={search} onChange={e => setSearch(e.target.value)} className="input !pr-10" />
                </div>
                {categories && categories.length > 0 && (
                  <select aria-label="קטגוריה" value={category} onChange={e => setCategory(e.target.value)} className="input sm:!w-56">
                    <option value="">כל הקטגוריות</option>
                    {categories.map(c => <option key={c.id} value={c.title}>{c.title}</option>)}
                  </select>
                )}
              </div>
              {legalLoading ? <Loading /> : legalPosts && legalPosts.length > 0 ? (
                <div className="rule-top">{legalPosts.map((p, i) => <LegalPostRow key={p.id} post={p} n={i + 1} />)}</div>
              ) : (
                <EmptyState title={search || category ? 'לא נמצאו מאמרים' : 'מאמרים משפטיים יתווספו בקרוב'} text={search || category ? 'נסו לשנות את החיפוש.' : 'חזרו לכאן בקרוב.'}
                  action={isAdmin && !search && !category ? <button onClick={() => setShowNewLegal(true)} className="btn btn-primary"><Plus size={16} />פרסום מאמר ראשון</button> : undefined} />
              )}
            </>
          )}
        </div>
      </section>

      {showNewWebinar && <NewWebinarModal onClose={() => setShowNewWebinar(false)} />}
      {showNewLegal && <NewLegalPostModal onClose={() => setShowNewLegal(false)} />}
    </div>
  )
}
