import { Link } from 'react-router-dom'
import { CountUp } from '../components/ui/motion'
import { Bars, Meter } from '../components/ui/charts'
import { PageHead, SectionHead } from '../components/ui/page'

const papers = [
  { title: 'אלימות על בסיס מגדר — שני המינים', year: '2023', participants: '847 משתתפים',
    abstract: 'מחקר כמותי-איכותני שבחן את שיעורי האלימות הביתית כלפי גברים בישראל, בהשוואה לנתונים קיימים על נשים. הממצאים מעלים תמונה מורכבת שמחייבת שינוי מדיני ותודעתי.' },
  { title: 'השלכות גירושין על ילדים ואבות', year: '2022', participants: '1,200 משפחות',
    abstract: 'מחקר אורך שעקב אחר משפחות אחרי גירושין. נמצא שמעורבות פעילה של האב משפיעה מהותית על רווחת הילדים, ונבחנו ההשלכות על בריאותו הנפשית של האב.' },
  { title: 'יעילות קבוצות תמיכה לגברים', year: '2024', participants: '450 משתתפים',
    abstract: 'מחקר התערבות שבחן את השפעת קבוצות התמיכה של העמותה על בריאות נפשית, תחושת שייכות ותפקוד הורי. 83% מהמשתתפים דיווחו על שיפור משמעותי.' },
]

const findings = [
  { value: 33, number: '1 מתוך 3', label: 'מקורבנות האלימות הביתית בישראל הוא גבר' },
  { value: 70, number: '70%', label: 'מהאבות הגרושים מדווחים על ניכור הורי' },
  { value: 60, number: '60%', label: 'מהגברים נפגעי האלימות לא פונים לעזרה' },
  { value: 85, number: '85%', label: 'מהמטופלים שלנו חזרו לתפקוד הורי מלא' },
]

export default function Research() {
  return (
    <div>
      <PageHead eyebrow="מחקר" title="העבודה שלנו מבוססת על ראיות"
        lead="אלימות כלפי גברים ומצבם של אבות אחרי גירושין כמעט לא נחקרו בישראל. אנחנו משקיעים במחקר כדי לשנות את זה." />

      <div className="wrap">
        <div className="stats">
          {[['12', 'מחקרים שפורסמו'], ['3', 'שיתופי פעולה אקדמיים'], ['5,000+', 'משתתפים במחקרים'], ['2024', 'עדכון אחרון']].map(([v, l]) => (
            <div key={l} className="stat"><div className="v">{v === '2024' ? <span className="ltr">{v}</span> : <CountUp value={v} />}</div><div className="l">{l}</div></div>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <SectionHead idx="01" eyebrow="ממצאים" title="מה המחקרים מראים" lead="נתונים מתוך המחקרים שהעמותה ערכה או השתתפה בהם." />
          <div className="grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-8">
            <div className="rule-top">
              {findings.map(f => (
                <div key={f.label} className="grid grid-cols-[130px_1fr] gap-5 items-center py-5 border-b border-line" data-reveal>
                  <span className="font-[family-name:var(--font-display)] font-semibold text-[2rem] text-brand ltr text-right">{f.number}</span>
                  <div><p>{f.label}</p><div className="mt-2"><Meter value={f.value} /></div></div>
                </div>
              ))}
            </div>
            <div className="panel">
              <h3 className="h3">שיפור אחרי קבוצת תמיכה</h3>
              <p className="meta">אחוז המשתתפים שדיווחו על שיפור, לפי מדד</p>
              <div className="mt-5"><Bars values={[83, 76, 71, 64]} labels={['תחושה כללית', 'שייכות', 'תפקוד הורי', 'שינה']} /></div>
              <p className="meta mt-3">מתוך מחקר 2024 (450 משתתפים) · פילוח המדדים להמחשה</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead idx="02" eyebrow="פרסומים" title="מחקרים נבחרים" />
          <div className="rule-top">
            {papers.map(p => (
              <div key={p.title} className="grid grid-cols-1 md:grid-cols-[90px_4fr_6fr_auto] gap-3 md:gap-6 py-7 border-b border-line items-start" data-reveal>
                <span className="font-[family-name:var(--font-display)] font-semibold text-[1.5rem] text-brand ltr text-right">{p.year}</span>
                <div><h3 className="h3">{p.title}</h3><p className="meta mt-1">{p.participants}</p></div>
                <p className="text-muted">{p.abstract}</p>
                <Link to="/contact" state={{ topic: p.title }} className="link whitespace-nowrap">בקשת המחקר</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-6 items-center">
          <div><h2 className="h2 text-white">חוקרים או עיתונאים?</h2><p className="text-[#c9d3e1] mt-3">נשמח לשתף נתונים ולשתף פעולה במחקרים חדשים.</p></div>
          <div className="lg:text-left"><Link to="/contact" className="btn btn-warm">פנייה לצוות המחקר</Link></div>
        </div>
      </section>
    </div>
  )
}
