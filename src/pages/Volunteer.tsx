import { useState, type FormEvent } from 'react'
import { CheckCircle } from 'lucide-react'
import { volunteersApi } from '../api/volunteers'
import { PageHead } from '../components/ui/page'
import { Photo } from '../components/ui/motion'

const interests = ['ייעוץ רגשי', 'ייעוץ משפטי', 'הדרכת קבוצות', 'ניהול מינהלי', 'שיווק ותקשורת', 'טכנולוגיה', 'הרצאות וסדנאות', 'ליווי אישי']

const roles = [
  ['אנשי מקצוע', 'עובדים סוציאליים, פסיכולוגים ועורכי דין — כמה שעות בחודש.'],
  ['מנחי קבוצות', 'הנחיה או הנחיה משותפת של קבוצת תמיכה שבועית.'],
  ['מתנדבי מעטפת', 'שיווק, טכנולוגיה, ניהול ואירועים.'],
]

export default function Volunteer() {
  const [form, setForm] = useState({
    full_name: '', phone_number: '', profession: '',
    volunteer_interests: [] as string[], other_interest: '', motivation: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const toggle = (i: string) => setForm(f => ({
    ...f,
    volunteer_interests: f.volunteer_interests.includes(i) ? f.volunteer_interests.filter(x => x !== i) : [...f.volunteer_interests, i],
  }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.volunteer_interests.length) { setError('בחרו לפחות תחום התנדבות אחד'); return }
    setLoading(true); setError('')
    try { await volunteersApi.submit(form); setSuccess(true) }
    catch (err: unknown) { setError(err instanceof Error ? err.message : 'שגיאה בשליחת הטופס.') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <PageHead eyebrow="התנדבות" title="יש לכם מקצוע? יש לכם מה לתת."
        lead="העמותה פועלת בזכות 50 מתנדבים ומטפלים. גם שעתיים בחודש עושות הבדל." />

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10 items-start">
          <div>
            <Photo caption="ערב מתנדבים" style={{ height: 260 }} variant={2} />
            <div className="rule-top mt-8">
              {roles.map(([t, d]) => (
                <div key={t} className="py-5 border-b border-line" data-reveal><h3 className="h3">{t}</h3><p className="text-muted">{d}</p></div>
              ))}
            </div>
          </div>

          <div className="panel" data-no-reveal>
            {success ? (
              <div className="text-center py-14" role="status">
                <span className="w-16 h-16 rounded-full bg-success-soft text-success flex items-center justify-center mx-auto mb-5"><CheckCircle size={32} /></span>
                <h2 className="h2">תודה רבה!</h2>
                <p className="text-muted mt-2 max-w-[40ch] mx-auto">קיבלנו את הבקשה. נחזור אליכם בקרוב לתיאום פגישת היכרות.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="h3">טופס הצטרפות</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div><label className="label" htmlFor="v-name">שם מלא</label>
                    <input id="v-name" type="text" required autoComplete="name" placeholder="ישראל ישראלי" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} className="input" /></div>
                  <div><label className="label" htmlFor="v-phone">טלפון</label>
                    <input id="v-phone" type="tel" required autoComplete="tel" placeholder="050-0000000" value={form.phone_number} onChange={e => setForm({ ...form, phone_number: e.target.value })} className="input" dir="ltr" /></div>
                </div>
                <div><label className="label" htmlFor="v-prof">מקצוע / תחום עיסוק</label>
                  <input id="v-prof" type="text" required placeholder="עורך דין, פסיכולוג, מהנדס…" value={form.profession} onChange={e => setForm({ ...form, profession: e.target.value })} className="input" /></div>
                <fieldset>
                  <legend className="label">תחומי התנדבות</legend>
                  <div className="flex flex-wrap gap-2">
                    {interests.map(i => {
                      const on = form.volunteer_interests.includes(i)
                      return <button key={i} type="button" aria-pressed={on} onClick={() => toggle(i)}
                        className={`tag !text-[.85rem] !py-1.5 !px-3.5 transition-colors ${on ? 'tag-ink' : 'hover:bg-line'}`}>{i}</button>
                    })}
                  </div>
                </fieldset>
                <div><label className="label" htmlFor="v-other">תחום נוסף <span className="text-muted font-normal">(לא חובה)</span></label>
                  <input id="v-other" type="text" value={form.other_interest} onChange={e => setForm({ ...form, other_interest: e.target.value })} className="input" /></div>
                <div><label className="label" htmlFor="v-mot">מה מניע אתכם להתנדב?</label>
                  <textarea id="v-mot" required rows={4} value={form.motivation} onChange={e => setForm({ ...form, motivation: e.target.value })} className="input" /></div>
                {error && <p className="error-box" role="alert">{error}</p>}
                <button type="submit" disabled={loading} className="btn btn-primary btn-block">{loading ? 'שולח…' : 'שליחת מועמדות'}</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
