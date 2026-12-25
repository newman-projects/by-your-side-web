import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { CountUp } from '../components/ui/motion'
import { Bars } from '../components/ui/charts'
import { PageHead, formatILS } from '../components/ui/page'

const amounts = [50, 100, 200, 500, 1000]
const impact = [
  { amount: '₪50', desc: 'שעת ייעוץ לאב שזקוק לעזרה דחופה.' },
  { amount: '₪150', desc: 'מפגש קבוצת תמיכה שלם לשמונה אבות.' },
  { amount: '₪500', desc: 'חודש שלם של ליווי אישי לאב בתהליך גירושין.' },
]

export default function Donate() {
  const [selected, setSelected] = useState<number | null>(100)
  const [custom, setCustom] = useState('')
  const [isMonthly, setIsMonthly] = useState(false)
  const [notice, setNotice] = useState('')
  const { user } = useAuth()
  const amount = custom ? Number(custom) : selected
  const valid = !!amount && amount > 0

  return (
    <div>
      <PageHead eyebrow="תרומה" title="₪150 מממנים ערב שלם של קבוצה לשמונה אבות."
        lead="העמותה פועלת מתרומות. כל שקל הולך לייעוץ, לקבוצות ולמלגות לאבות שלא יכולים לשלם." />

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10 items-start">
          <div className="panel" data-no-reveal>
            <div className="seg w-full" role="group" aria-label="סוג תרומה">
              {[{ v: false, l: 'חד-פעמית' }, { v: true, l: 'חודשית' }].map(o => (
                <button key={o.l} type="button" className={`flex-1 ${isMonthly === o.v ? 'on' : ''}`} aria-pressed={isMonthly === o.v} onClick={() => setIsMonthly(o.v)}>{o.l}</button>
              ))}
            </div>

            <p className="label mt-6">סכום</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {amounts.map(a => {
                const on = selected === a && !custom
                return (
                  <button key={a} type="button" aria-pressed={on} onClick={() => { setSelected(a); setCustom('') }}
                    className={`py-3 rounded-lg border font-semibold ltr transition-colors ${on ? 'bg-ink text-white border-ink' : 'bg-elevated border-line-strong hover:border-ink'}`}>
                    ₪{a}
                  </button>
                )
              })}
            </div>
            <label className="label mt-4" htmlFor="d-custom">סכום אחר</label>
            <input id="d-custom" type="number" min="1" inputMode="numeric" placeholder="₪" value={custom}
              onChange={e => { setCustom(e.target.value); setSelected(null) }} className="input" dir="ltr" />

            <div className="flex justify-between items-baseline mt-6 pt-5 border-t border-line">
              <span className="text-muted">תרומה {isMonthly ? 'חודשית' : 'חד-פעמית'}</span>
              <span className="font-[family-name:var(--font-display)] font-semibold text-[2rem] ltr">{valid ? formatILS(amount!) : '—'}{isMonthly && valid && <span className="text-[1rem] text-muted"> /חודש</span>}</span>
            </div>

            {user ? (
              <button type="button" className="btn btn-warm btn-block mt-4" disabled={!valid}
                onClick={() => setNotice('מערכת התשלום תתווסף בקרוב. תודה על הרצון לתרום!')}>
                תרומה {valid ? formatILS(amount!) : ''}{isMonthly ? ' לחודש' : ''}
              </button>
            ) : (
              <>
                <Link to="/login" state={{ from: '/donate' }} className="btn btn-primary btn-block mt-4">כניסה לביצוע תרומה</Link>
                <p className="hint text-center">יש להתחבר כדי לתרום.</p>
              </>
            )}
            {notice && <p className="mt-3 text-[.9rem] text-brand" role="status">{notice}</p>}
            <p className="meta flex items-center justify-center gap-1.5 mt-4"><Lock size={13} />תשלום מאובטח · קבלה לפי סעיף 46</p>
          </div>

          <div>
            <h2 className="h2">מה התרומה מאפשרת</h2>
            <div className="rule-top mt-6">
              {impact.map(i => (
                <div key={i.amount} className="grid grid-cols-[110px_1fr] gap-4 items-baseline py-5 border-b border-line" data-reveal>
                  <span className="font-[family-name:var(--font-display)] font-semibold text-[1.75rem] text-brand ltr text-right">{i.amount}</span>
                  <span className="text-muted">{i.desc}</span>
                </div>
              ))}
            </div>

            <div className="panel mt-8">
              <div className="flex justify-between items-baseline"><h3 className="h3">לאן הולך כל שקל</h3><span className="meta">להמחשה</span></div>
              <div className="mt-5"><Bars values={[48, 27, 15, 10]} labels={['ייעוץ וטיפול', 'קבוצות תמיכה', 'מלגות', 'תפעול']} /></div>
            </div>

            <div className="stats mt-8">
              <div className="stat"><div className="v"><CountUp value="2,000+" /></div><div className="l">אבות שליווינו</div></div>
              <div className="stat"><div className="v"><CountUp value="50+" /></div><div className="l">מטפלים ומתנדבים</div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap max-w-[60ch] text-center">
          <h2 className="h2">תודה לכל התורמים</h2>
          <p className="text-muted mt-3">בזכותכם אנחנו ממשיכים להיות לצד אלפי גברים בישראל ברגעים הקשים בחייהם.</p>
        </div>
      </section>
    </div>
  )
}
