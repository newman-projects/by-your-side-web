import { Link } from 'react-router-dom'
import { Download } from 'lucide-react'
import { PageHead } from '../components/ui/page'

const guides = [
  { topic: 'משפטי', title: 'מדריך גירושין שלב אחר שלב', pages: 48, updated: '2024',
    description: 'מהגשת הבקשה, דרך הגישור ועד סיום ההליך המשפטי.' },
  { topic: 'משמורת', title: 'זכויות האב במשמורת', pages: 36, updated: '2024',
    description: 'ביקורים, החלטות רפואיות, חינוך — וכל מה שחשוב לדעת.' },
  { topic: 'כלכלה', title: 'כלכלה ומזונות לאב הגרוש', pages: 42, updated: '2023',
    description: 'חישוב מזונות, חלוקת רכוש, זכאויות מס וניהול תקציב אחרי הגירושין.' },
  { topic: 'ניכור הורי', title: 'התמודדות עם ניכור הורי', pages: 54, updated: '2024',
    description: 'הכרת הסימנים, תיעוד, פנייה לערכאות ושמירה על הקשר עם הילדים.' },
  { topic: 'רשויות', title: 'פנייה לרשויות — מה לדעת', pages: 30, updated: '2024',
    description: 'שירותי רווחה, משטרה, בתי משפט — איך לפעול נכון ולשמור על הזכויות.' },
  { topic: 'רגשי', title: 'שמירה על בריאות נפשית בגירושין', pages: 38, updated: '2023',
    description: 'כלים לניהול מתח, חיזוק הדימוי העצמי ובניית חיים חדשים.' },
]

export default function Guides() {
  return (
    <div>
      <PageHead eyebrow="מדריכים" title="מדריכים מעשיים, שלב אחר שלב"
        lead={`${guides.length} מדריכים שנכתבו על ידי עורכי דין, פסיכולוגים ועובדים סוציאליים. זמינים ללא עלות לכל מי שפונה לעמותה.`} />

      <section className="section !pt-8">
        <div className="wrap">
          <div className="overflow-x-auto">
            <table className="table min-w-[720px]">
              <thead><tr><th>מדריך</th><th>נושא</th><th>היקף</th><th>עודכן</th><th /></tr></thead>
              <tbody>
                {guides.map(g => (
                  <tr key={g.title}>
                    <td><b className="block">{g.title}</b><span className="text-muted text-[.9rem]">{g.description}</span></td>
                    <td><span className="tag">{g.topic}</span></td>
                    <td className="num whitespace-nowrap"><span className="ltr">{g.pages}</span> עמ׳</td>
                    <td className="num ltr">{g.updated}</td>
                    <td className="end"><Link to="/contact" state={{ topic: g.title }} className="btn btn-secondary btn-sm"><Download size={14} />בקשת המדריך</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="meta mt-4">המדריכים אינם מחליפים ייעוץ משפטי פרטני. לשאלות ספציפיות — פנו אלינו.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-6 items-center">
          <div>
            <h2 className="h2">לא מצאתם מה שחיפשתם?</h2>
            <p className="text-muted mt-3">הצוות זמין לענות על כל שאלה, או להתאים לכם ייעוץ אישי.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/contact" className="btn btn-primary">יצירת קשר</Link>
            <Link to="/services" className="btn btn-secondary">כל השירותים</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
