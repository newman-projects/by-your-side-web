import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { servicesApi } from '../api/services'
import Loading from '../components/ui/Loading'
import PlanCards from '../components/PlanCards'
import { PageHead, SectionHead, EmptyState } from '../components/ui/page'
import { PHONE_DISPLAY, PHONE_TEL } from '../components/ui/PhoneContactModal'

const services = [
  { title: 'ייעוץ אישי', meta: '50 דקות · פרונטלי או בווידאו', price: 'ייעוץ ראשוני ללא עלות',
    desc: 'פגישות קבועות עם עובד סוציאלי מוסמך: התמודדות רגשית, תכנון הורות משותפת והכנה לשיחות קשות עם הילדים.',
    features: ['פגישות אישיות', 'תמיכה רגשית', 'כלים מעשיים', 'מעקב שוטף'] },
  { title: 'ייעוץ משפטי', meta: 'פגישה ראשונה ללא עלות', price: 'פגישה ראשונה חינם',
    desc: 'ייעוץ ראשוני בנושאי גירושין, משמורת, מזונות, ניכור הורי וזכויות האב, והפניה לעורכי דין שמכירים את התחום.',
    features: ['הכנה לדיון', 'נושאי משמורת', 'ניכור הורי', 'זכויות האב'] },
  { title: 'קבוצות תמיכה', meta: 'שבועי · 8–12 משתתפים', price: 'בתיאום אישי', link: ['/groups', 'ללוח הקבוצות'],
    desc: 'מרחב בטוח ומכבד לאבות גרושים, בהנחיית איש מקצוע. ארבעה סוגי קבוצות בכמה ערים.',
    features: ['מפגשים שבועיים', 'קבוצות קטנות', 'מנחה מקצועי', 'אנונימי ובטוח'] },
  { title: 'טיפול פסיכולוגי', meta: 'טיפול קצר או ארוך מועד', price: 'לפי הסכם',
    desc: 'טיפול פרטני לגברים שמתמודדים עם ההשלכות הנפשיות של גירושין, אלימות וסכסוכי משמורת.',
    features: ['טיפול CBT', 'עיבוד טראומה', 'בניית עמידות', 'כלי הורות'] },
  { title: 'סדנאות', meta: '4–6 מפגשים', price: 'לפי תוכנית',
    desc: 'סדנאות העצמה, הרצאות ומפגשי הדרכה להורות מיטיבה ולהתמודדות עם גירושין.',
    features: ['הורות משותפת', 'כלים רגשיים', 'מומחים מוזמנים', 'מפגשים מעשיים'] },
  { title: 'ווביינרים מקוונים', meta: 'בזום · מכל מקום', price: 'חינם או בתשלום סמלי', link: ['/community', 'ללוח המפגשים'],
    desc: 'מפגשים מקוונים עם מומחים בנושאי גירושין, ילדים ובריאות נפשית.',
    features: ['זמין מכל מקום', 'שאלות ותשובות', 'תיעוד מפגשים'] },
]

export default function Services() {
  const { data: plans, isLoading } = useQuery({ queryKey: ['payment-plans'], queryFn: servicesApi.paymentPlans })

  return (
    <div>
      <PageHead eyebrow="שירותים" title="ליווי מקצועי לכל שלב בגירושין"
        lead="כל שירות מתחיל בשיחת היכרות חינמית. אחריה בונים יחד תוכנית — ואפשר לשנות אותה בכל שלב.">
        <Link to="/contact" className="btn btn-primary mt-5">קביעת שיחת היכרות</Link>
      </PageHead>

      <section className="section !pt-8">
        <div className="wrap rule-top">
          {services.map((s, i) => (
            <div key={s.title} className="grid grid-cols-1 md:grid-cols-[56px_4fr_5fr_3fr] gap-3 md:gap-6 py-9 border-b border-line" data-reveal>
              <span className="text-brand font-semibold tabular">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2 className="h2 !text-[1.5rem]">{s.title}</h2>
                <p className="meta mt-1.5">{s.meta}</p>
                <span className="tag tag-brand mt-3">{s.price}</span>
              </div>
              <p className="text-muted prose-measure">{s.desc}</p>
              <ul className="text-[.9rem] text-muted space-y-1.5">
                {s.features.map(f => <li key={f}>· {f}</li>)}
                {s.link && <li className="pt-1"><Link to={s.link[0]} className="link">{s.link[1]}</Link></li>}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="מסלולי ליווי" title="בחרו מסלול" lead="אפשר להוסיף מסלול לסל ולשלם באתר, או לדבר איתנו קודם." />
          {isLoading ? <Loading /> : plans && plans.length > 0
            ? <PlanCards plans={plans} showDescription />
            : <EmptyState title="המסלולים יתעדכנו בקרוב" text="בינתיים אפשר לקבוע שיחת היכרות חינמית." action={<Link to="/contact" className="btn btn-secondary btn-sm">יצירת קשר</Link>} />}
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-8 items-center">
          <div>
            <h2 className="h2">לא בטוחים איזה שירות מתאים לכם?</h2>
            <p className="text-muted mt-3 max-w-[55ch]">התקשרו לייעוץ ראשוני חינמי ונעזור לכם למצוא את הדרך הנכונה.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <a href={PHONE_TEL} className="btn btn-primary"><Phone size={16} /><span className="ltr">{PHONE_DISPLAY}</span></a>
            <Link to="/contact" className="btn btn-secondary">השארת פרטים</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
