import { useState, type FormEvent, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock, CheckCircle } from 'lucide-react'
import { contactApi } from '../api/contact'
import PhoneContactModal, { PHONE_DISPLAY } from '../components/ui/PhoneContactModal'
import { isOfficeOpen, OFFICE_EMAIL } from '../components/layout/Footer'
import { PageHead } from '../components/ui/page'

const MAPS_URL = 'https://maps.google.com/?q=מצדה+9,+בני+ברק,+ישראל'
const topics = ['ייעוץ אישי', 'ייעוץ משפטי', 'קבוצת תמיכה', 'אחר']

function InfoRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[28px_1fr] gap-3.5 py-5 border-b border-line">
      <span className="text-brand mt-0.5">{icon}</span>
      <div><b className="block">{title}</b>{children}</div>
    </div>
  )
}

export default function Contact() {
  const location = useLocation()
  const preset = (location.state as { topic?: string } | null)?.topic
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: preset ? `אשמח לשמוע על ${preset}.` : '' })
  const [topic, setTopic] = useState(preset ? 'קבוצת תמיכה' : '')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [showPhone, setShowPhone] = useState(false)
  const open = isOfficeOpen()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const message = topic ? `[${topic}] ${form.message}` : form.message
      await contactApi.submit({ ...form, message })
      setSuccess(true)
      setForm({ name: '', email: '', phone: '', message: '' }); setTopic('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'שגיאה בשליחת הטופס. נסו שוב.')
    } finally { setLoading(false) }
  }

  return (
    <div>
      <PageHead eyebrow="צרו קשר" title="ספרו לנו מה קורה. נחזור אליכם בהקדם."
        lead="הפנייה דיסקרטית. אפשר לכתוב כמה מילים בלבד — את השאר נשאל בטלפון." />

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-10">
          <div className="panel" data-no-reveal>
            {success ? (
              <div className="text-center py-14" role="status">
                <span className="w-16 h-16 rounded-full bg-success-soft text-success flex items-center justify-center mx-auto mb-5"><CheckCircle size={32} /></span>
                <h2 className="h2">ההודעה נשלחה</h2>
                <p className="text-muted mt-2">ניצור איתכם קשר בהקדם האפשרי.</p>
                <button onClick={() => setSuccess(false)} className="btn btn-secondary mt-7">שליחת הודעה נוספת</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="h3">השארת פרטים</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div><label className="label" htmlFor="c-name">שם מלא</label>
                    <input id="c-name" type="text" required autoComplete="name" placeholder="ישראל ישראלי" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" /></div>
                  <div><label className="label" htmlFor="c-phone">טלפון <span className="text-muted font-normal">(לא חובה)</span></label>
                    <input id="c-phone" type="tel" autoComplete="tel" placeholder="050-0000000" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="input" dir="ltr" /></div>
                </div>
                <div><label className="label" htmlFor="c-email">אימייל</label>
                  <input id="c-email" type="email" required autoComplete="email" placeholder="name@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="input" dir="ltr" /></div>
                <fieldset>
                  <legend className="label">במה נוכל לעזור?</legend>
                  <div className="flex flex-wrap gap-2">
                    {topics.map(t => (
                      <button key={t} type="button" onClick={() => setTopic(topic === t ? '' : t)} aria-pressed={topic === t}
                        className={`tag !text-[.85rem] !py-1.5 !px-3.5 transition-colors ${topic === t ? 'tag-ink' : 'hover:bg-line'}`}>{t}</button>
                    ))}
                  </div>
                </fieldset>
                <div><label className="label" htmlFor="c-msg">הודעה</label>
                  <textarea id="c-msg" required rows={5} placeholder="כמה מילים על המצב…" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="input" />
                  <p className="hint">אין צורך לשתף פרטים מזהים של הילדים.</p></div>
                {error && <p className="error-box" role="alert">{error}</p>}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="meta">הפרטים נשמרים בסודיות ולא מועברים לגורמים חיצוניים.</span>
                  <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'שולח…' : 'שליחה'}</button>
                </div>
              </form>
            )}
          </div>

          <div>
            <div className="rule-top">
              <InfoRow icon={<Phone size={20} />} title="טלפון ו-WhatsApp">
                <button onClick={() => setShowPhone(true)} className="ltr font-[family-name:var(--font-display)] font-semibold text-[1.4rem] hover:text-brand transition-colors">{PHONE_DISPLAY}</button>
              </InfoRow>
              <InfoRow icon={<Mail size={20} />} title="אימייל"><a href={`mailto:${OFFICE_EMAIL}`} className="text-muted hover:text-brand break-all">{OFFICE_EMAIL}</a></InfoRow>
              <InfoRow icon={<MapPin size={20} />} title="משרד ראשי"><a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-brand">מצדה 9, בני ברק — ניווט</a></InfoRow>
              <InfoRow icon={<Clock size={20} />} title="שעות פעילות">
                <p className="text-muted">א׳–ה׳, 08:30–14:30 <span className={`tag mr-1.5 ${open ? 'tag-green' : 'tag-red'}`}>{open ? 'פתוח עכשיו' : 'סגור עכשיו'}</span></p>
              </InfoRow>
              <InfoRow icon={<MapPin size={20} />} title="סניפים"><p className="text-muted">בני ברק · ראשון לציון · ירושלים · תל אביב · רמת גן · טבריה · מודיעין ועוד</p></InfoRow>
            </div>
            <div className="mt-6 rounded-xl p-5 bg-warm-soft border border-[#f6cf9f]">
              <b>במצב חירום?</b>
              <p className="text-[.9rem] mt-1">קו התמיכה פתוח א׳–ה׳ 20:00–00:00. בסכנה מיידית — משטרה <span className="ltr font-bold">100</span>.</p>
            </div>
          </div>
        </div>
      </section>
      {showPhone && <PhoneContactModal onClose={() => setShowPhone(false)} />}
    </div>
  )
}
