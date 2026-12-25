import { Link } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { Photo, Marquee } from '../components/ui/motion'
import { PageHead } from '../components/ui/page'
import { PHONE_DISPLAY, PHONE_TEL } from '../components/ui/PhoneContactModal'

const groups = [
  { title: 'קבוצת גירושין', frequency: 'מפגש שבועי', cities: ['תל אביב', 'ירושלים', 'חיפה', 'בני ברק', 'ראשון לציון'],
    description: 'קבוצה פתוחה לאבות גרושים בכל שלבי ההליך. המפגשים מלווים את המשתתפים דרך התהליך המשפטי, הרגשי והמשפחתי.' },
  { title: 'אלימות במשפחה', frequency: 'מפגש דו-שבועי', cities: ['תל אביב', 'ירושלים', 'חיפה', 'פתח תקווה', 'נתניה'],
    description: 'קבוצה ייעודית לגברים שחוו אלימות פיזית, רגשית או מילולית מצד בת הזוג. מרחב בטוח להכרה, עיבוד וריפוי.' },
  { title: 'אלימות מינית', frequency: 'מפגש שבועי', cities: ['תל אביב', 'ירושלים', 'חיפה'],
    description: 'קבוצה טיפולית לגברים נפגעי אלימות מינית, בליווי מטפל מוסמך. נושאים שקשה לדבר עליהם לבד — בזהירות ובכבוד.' },
  { title: 'יחידה טיפולית', frequency: 'אינטנסיבי — לפי צורך', cities: ['תל אביב', 'ירושלים', 'חיפה', 'בני ברק'],
    description: 'יחידה אינטנסיבית למקרים מורכבים שדורשים ליווי נפשי עמוק, בהנחיית פסיכולוגים קליניים מנוסים.' },
]

const allCities = ['תל אביב', 'ירושלים', 'חיפה', 'בני ברק', 'פתח תקווה', 'נתניה', 'אשדוד', 'ראשון לציון', 'רחובות', 'אשקלון', 'באר שבע']

const steps = [
  ['פנייה ראשונית', 'בטלפון או דרך האתר. ייעוץ ראשוני ללא עלות.'],
  ['שיחת הערכה', 'שיחה קצרה עם מנחה הקבוצה כדי למצוא את ההתאמה הטובה ביותר.'],
  ['המפגש הראשון', 'מגיעים, מכירים את הקבוצה, ואין חובה לדבר.'],
]

export default function Groups() {
  return (
    <div>
      <PageHead eyebrow="קבוצות תמיכה" title="ערב אחד בשבוע עם אבות שמבינים"
        lead="קבוצות קטנות בהנחיית מטפלים מוסמכים. מגיעים, מקשיבים, ומדברים כשמוכנים." />

      <section className="section">
        <div className="wrap">
          <h2 className="h2 mb-6">סוגי הקבוצות</h2>
          <div className="overflow-x-auto">
            <table className="table min-w-[760px]">
              <thead><tr><th>קבוצה</th><th>למי ומה</th><th>תדירות</th><th>ערים</th><th /></tr></thead>
              <tbody>
                {groups.map(g => (
                  <tr key={g.title}>
                    <td className="font-semibold whitespace-nowrap">{g.title}</td>
                    <td className="text-muted max-w-[42ch]">{g.description}</td>
                    <td className="whitespace-nowrap">{g.frequency}</td>
                    <td><div className="flex flex-wrap gap-1.5">{g.cities.map(c => <span key={c} className="tag">{c}</span>)}</div></td>
                    <td className="end"><Link to="/contact" state={{ topic: g.title }} className="btn btn-secondary btn-sm">הצטרפות</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="h2 mb-8">איך מצטרפים</h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 reveal-kids">
            {steps.map(([t, d], i) => (
              <li key={t} className="pt-5 border-t-2 border-ink">
                <span className="block font-[family-name:var(--font-display)] font-semibold text-[2.5rem] leading-none text-brand tabular">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3 mt-2.5">{t}</h3>
                <p className="text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Marquee items={allCities} />

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-10 items-center">
          <Photo caption="חדר המפגשים, תל אביב" style={{ height: 320 }} variant={1} />
          <div>
            <h2 className="h2">לא בטוחים איזו קבוצה מתאימה?</h2>
            <p className="text-muted mt-3">ספרו לנו מה עובר עליכם ונתאים יחד. השיחה דיסקרטית.</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link to="/contact" className="btn btn-primary">השארת פרטים</Link>
              <a href={PHONE_TEL} className="btn btn-secondary"><Phone size={16} /><span className="ltr">{PHONE_DISPLAY}</span></a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
