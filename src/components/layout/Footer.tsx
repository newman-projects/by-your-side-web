import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'
import PhoneContactModal, { PHONE_DISPLAY } from '../ui/PhoneContactModal'

const MAPS_URL = 'https://maps.google.com/?q=מצדה+9,+בני+ברק,+ישראל'
export const OFFICE_EMAIL = 'office.letsidchem@gmail.com'

export function isOfficeOpen(now = new Date()): boolean {
  const day = now.getDay()
  const mins = now.getHours() * 60 + now.getMinutes()
  return day >= 0 && day <= 4 && mins >= 510 && mins < 870
}

const cols = [
  { title: 'האתר', links: [['אודות', '/about'], ['שירותים', '/services'], ['קבוצות תמיכה', '/groups'], ['מאמרים', '/articles'], ['מדריכים', '/guides'], ['בתקשורת', '/media']] },
  { title: 'לקבל ולתת עזרה', links: [['מוקד חירום', '/emergency'], ['קהילה ווביינרים', '/community'], ['פסיקות בית משפט', '/court-rulings'], ['מחקרים', '/research'], ['התנדבות', '/volunteer'], ['תרומה', '/donate']] },
]

export default function Footer() {
  const [showPhone, setShowPhone] = useState(false)
  const open = isOfficeOpen()

  return (
    <footer className="bg-surface border-t border-line mt-0" data-no-reveal>
      <div className="wrap grid grid-cols-1 md:grid-cols-[5fr_2fr_2fr_3fr] gap-10 py-14">
        <div>
          <img src="/logo.png" alt="לצדכם — העמותה למען הגברים בישראל" className="h-20 w-auto mb-4" />
          <p className="meta max-w-[42ch]">מרכז לתמיכה מקצועית, ליווי משפטי וטיפול לאבות גרושים ולגברים נפגעי אלימות. פועלים ב-11 ערים בישראל.</p>
        </div>
        {cols.map(c => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-[.875rem] font-bold mb-4">{c.title}</h2>
            <ul className="space-y-2.5">
              {c.links.map(([l, h]) => (
                <li key={h}><Link to={h} className="meta hover:text-brand transition-colors">{l}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="text-[.875rem] font-bold mb-4">משרד ראשי</h2>
          <ul className="space-y-3 text-[.875rem] text-muted">
            <li><button onClick={() => setShowPhone(true)} className="flex items-center gap-2.5 hover:text-brand transition-colors"><Phone size={15} /><span className="ltr">{PHONE_DISPLAY}</span></button></li>
            <li><a href={`mailto:${OFFICE_EMAIL}`} className="flex items-center gap-2.5 hover:text-brand transition-colors break-all"><Mail size={15} className="shrink-0" />{OFFICE_EMAIL}</a></li>
            <li><a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2.5 hover:text-brand transition-colors"><MapPin size={15} className="shrink-0 mt-1" /><span>מצדה 9, בני ברק<br />ראשון לציון · ירושלים · תל אביב</span></a></li>
            <li className="flex items-center gap-2.5 flex-wrap"><Clock size={15} />א׳–ה׳, 08:30–14:30
              <span className={`tag ${open ? 'tag-green' : 'tag-red'}`}>{open ? 'פתוח עכשיו' : 'סגור עכשיו'}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap border-t border-line py-5 flex flex-col sm:flex-row justify-between gap-2 text-[.75rem] text-muted">
        <span>© {new Date().getFullYear()} לצדכם — העמותה למען הגברים בישראל</span>
        <a href="https://www.byourside.org" target="_blank" rel="noopener noreferrer" className="hover:text-brand transition-colors">www.byourside.org</a>
      </div>
      {showPhone && <PhoneContactModal onClose={() => setShowPhone(false)} />}
    </footer>
  )
}
