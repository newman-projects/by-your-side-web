import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Phone, MessageCircle, Clock } from 'lucide-react'
import { PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL } from '../components/ui/PhoneContactModal'
import { SplitText } from '../components/ui/motion'

/** Hotline hours: Sunday–Thursday, 20:00–24:00. */
function useHotlineStatus() {
  const [isOpen, setIsOpen] = useState(false)
  useEffect(() => {
    const check = () => {
      const now = new Date()
      const day = now.getDay()
      setIsOpen(day >= 0 && day <= 4 && now.getHours() >= 20)
    }
    check()
    const timer = setInterval(check, 60_000)
    return () => clearInterval(timer)
  }, [])
  return isOpen
}

const services = [
  ['תמיכה רגשית', 'שיחה עם מאזין מקצועי — בלי שיפוט ובלי לחץ. פשוט מישהו שמקשיב.'],
  ['התערבות במשבר', 'כלים מיידיים להתמודדות עם רגעי משבר — יחד נצלח גם את הרגע הזה.'],
  ['הפניה להמשך', 'חיבור לפסיכולוגים, עורכי דין, קבוצות תמיכה וגורמי רווחה.'],
]

const steps = [
  'נשמו עמוק — אתם לא לבד.',
  `התקשרו למוקד: ${PHONE_DISPLAY}.`,
  'אם אתם בסכנה מיידית — חייגו 100 (משטרה) או 101 (מד״א).',
  'הרחיקו את עצמכם ממצב מסוכן, גם אם רק לחדר אחר.',
  'ודאו שהילדים בטוחים.',
  'אחרי הרגע החריף — פנו לייעוץ מקצועי בהקדם. אל תקבלו החלטות גדולות הלילה.',
]

const emergencyNumbers = [
  ['100', 'משטרת ישראל'],
  ['101', 'מד״א — מגן דוד אדום'],
  ['102', 'כיבוי אש'],
  ['1201', 'ער״ן — עזרה ראשונה נפשית'],
]

export default function Emergency() {
  const isOpen = useHotlineStatus()

  return (
    <div>
      <section className="py-14 md:py-20 border-b border-line">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-10 items-end">
          <div>
            <p className="eyebrow">מוקד חירום</p>
            <SplitText text="קשה עכשיו? אפשר להתקשר." className="display mt-3.5" />
            <p className="lead mt-5">מאזינים מקצועיים, בלי שיפוט ובלי לחץ. לא צריך להסביר הכל — מספיק להתחיל.</p>
            <a href={PHONE_TEL} className="block ltr text-right font-[family-name:var(--font-display)] font-bold text-brand text-[clamp(3rem,8vw,5.5rem)] leading-none mt-8 hover:text-brand-hover transition-colors">{PHONE_DISPLAY}</a>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <span className={`tag ${isOpen ? 'tag-green live' : 'tag-red'}`}>{isOpen ? 'פתוח עכשיו' : 'סגור כרגע'}</span>
              <span className="meta flex items-center gap-1.5"><Clock size={14} />א׳–ה׳, 20:00–00:00</span>
            </div>
            <div className="flex flex-wrap gap-3 mt-7">
              <a href={PHONE_TEL} className="btn btn-primary btn-lg"><Phone size={18} />התקשרות</a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg"><MessageCircle size={18} />WhatsApp</a>
            </div>
            {!isOpen && <p className="meta mt-4">המוקד סגור כרגע? שלחו הודעת WhatsApp ונחזור אליכם, או פנו לער״ן בטלפון 1201 — פתוח 24/7.</p>}
          </div>

          <aside className="dark rounded-xl p-7" aria-labelledby="danger-title">
            <h2 id="danger-title" className="h3 text-white">בסכנה מיידית?</h2>
            <p className="meta mt-1">התקשרו מיד לאחד מהמספרים — זמינים 24/7.</p>
            <ul className="mt-4 border-t border-[#2b4366]">
              {emergencyNumbers.map(([num, label]) => (
                <li key={num}>
                  <a href={`tel:${num}`} className="flex justify-between items-center py-4 border-b border-[#2b4366] hover:text-warm transition-colors">
                    <span>{label}</span>
                    <span className="font-[family-name:var(--font-display)] font-semibold text-[2rem] text-white ltr">{num}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10">
          <h2 className="h2">מה תקבלו בשיחה</h2>
          <div className="rule-top">
            {services.map(([t, d], i) => (
              <div key={t} className="index-row md:!grid-cols-[48px_3fr_5fr]">
                <span className="n">{String(i + 1).padStart(2, '0')}</span><span className="h3">{t}</span><span className="text-muted">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10">
          <h2 className="h2">אם אתם במשבר עכשיו</h2>
          <ol className="text-[1.1rem] border-b border-line">
            {steps.map((s, i) => (
              <li key={i} className="grid grid-cols-[36px_1fr] py-4 border-t border-line" data-reveal>
                <span className="text-brand font-semibold tabular">{i + 1}.</span><span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-6 items-center">
          <div>
            <h2 className="h2">כשהרגע הקשה עובר</h2>
            <p className="text-muted mt-3 max-w-[55ch]">ליווי אישי, ייעוץ משפטי וקבוצות תמיכה יכולים לעזור לבנות את ההמשך. השיחה הראשונה ללא עלות.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/services" className="btn btn-primary">כל השירותים</Link>
            <Link to="/groups" className="btn btn-secondary">קבוצות תמיכה</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
