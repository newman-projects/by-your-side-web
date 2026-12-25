import { Link } from 'react-router-dom'
import { PHONE_DISPLAY, PHONE_TEL } from '../components/ui/PhoneContactModal'

export default function NotFound() {
  return (
    <section className="py-20 md:py-28">
      <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-10 items-center">
        <div>
          <p className="eyebrow">שגיאה 404</p>
          <h1 className="display mt-3.5">הדף הזה לא נמצא.<br /><span className="text-brand">אבל אנחנו כאן.</span></h1>
          <p className="lead text-muted mt-5">ייתכן שהקישור ישן או שהדף הועבר. אפשר לחזור לדף הבית, או לבחור לאן להמשיך.</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/" className="btn btn-primary">לדף הבית</Link>
            <a href={PHONE_TEL} className="btn btn-secondary"><span className="ltr">{PHONE_DISPLAY}</span></a>
          </div>
        </div>
        <ul className="rule-top">
          {[['/services', 'שירותים'], ['/groups', 'קבוצות תמיכה'], ['/articles', 'מאמרים'], ['/emergency', 'מוקד חירום'], ['/contact', 'יצירת קשר']].map(([to, l]) => (
            <li key={to}><Link to={to} className="flex justify-between py-4 border-b border-line hover:text-brand transition-colors"><span className="font-semibold">{l}</span><span>←</span></Link></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
