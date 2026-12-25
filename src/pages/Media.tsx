import { Link } from 'react-router-dom'
import { Marquee } from '../components/ui/motion'
import { PageHead } from '../components/ui/page'

const pressItems = [
  { outlet: 'ידיעות אחרונות', type: 'עיתון', date: 'מרץ 2024', headline: 'גברים גם הם קורבנות אלימות — ישראל מתעוררת',
    excerpt: 'כתבה מעמיקה על העלייה בפניות גברים לעמותה ועל השינוי התודעתי שהיא מובילה.' },
  { outlet: 'ערוץ 13', type: 'טלוויזיה', date: 'ינואר 2024', headline: 'ראיון עם המנכ״ל — גברים שנפגעו בשתיקה',
    excerpt: 'ראיון על שנות הפעילות, האתגרים, ומה המשמעות של מרחב בטוח לגברים בישראל.' },
  { outlet: 'מאקו', type: 'אונליין', date: 'ספטמבר 2023', headline: 'תופעת ניכור הורי — השקט שמחריש',
    excerpt: 'סקירה על ניכור הורי בישראל, עם עדויות של אבות שהעמותה עזרה להם לחזור לילדיהם.' },
  { outlet: 'הארץ', type: 'עיתון', date: 'יוני 2023', headline: 'המרכז שעוזר לאבות גרושים למצוא את דרכם',
    excerpt: 'פרופיל על העמותה — מי, מה, ולמה המודל שלה ייחודי בנוף השירותים הסוציאליים.' },
  { outlet: 'כאן 11', type: 'רדיו וטלוויזיה', date: 'פברואר 2023', headline: 'כתבה על שירותי הארגון ופעילותו ברחבי הארץ',
    excerpt: 'סיקור שירותי הסיוע ב-11 ערים, עם דגש על נגישות למגזרים שונים.' },
  { outlet: 'גלובס', type: 'כלכלה', date: 'נובמבר 2022', headline: 'עמותות חברתיות שמשנות חיים — לצדכם ברשימה',
    excerpt: 'העמותה נכללה ברשימת 10 עמותות חברתיות מובילות, בזכות שקיפות, יעילות ורוחב פעולה.' },
]

const socials = [
  ['YouTube', 'סרטונים, ראיונות ומעגלי שיח', 'https://www.youtube.com'],
  ['Facebook', 'עדכונים, מאמרים ופעילות הארגון', 'https://www.facebook.com'],
  ['TikTok', 'תכנים קצרים ומעוררי מחשבה', 'https://www.tiktok.com'],
]

export default function Media() {
  return (
    <div>
      <PageHead eyebrow="בתקשורת" title="מה כתבו ואמרו עלינו"
        lead="כתבות, ראיונות וסיקורים על העבודה שלנו ועל הנושאים שבלב הפעילות." />

      <Marquee items={pressItems.map(p => p.outlet)} ink />

      <section className="section">
        <div className="wrap rule-top">
          {pressItems.map(p => (
            <div key={p.headline} className="grid grid-cols-1 md:grid-cols-[180px_1fr_140px] gap-3 md:gap-8 py-7 border-b border-line" data-reveal>
              <div><b className="block">{p.outlet}</b><span className="meta">{p.type}</span></div>
              <div><h2 className="h3">{p.headline}</h2><p className="text-muted mt-1 max-w-[70ch]">{p.excerpt}</p></div>
              <span className="meta md:text-left">{p.date}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10">
          <h2 className="h2">ברשתות החברתיות</h2>
          <div className="rule-top">
            {socials.map(([name, desc, href]) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="index-row md:!grid-cols-[160px_1fr_auto]">
                <span className="h3 ltr text-right">{name}</span><span className="text-muted">{desc}</span><span className="go">מעבר ↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-6 items-center">
          <div><h2 className="h2">עיתונאים ואנשי תקשורת</h2><p className="text-muted mt-3">לראיונות, ציטוטים ומידע לכתבות — פנו אלינו ישירות.</p></div>
          <div className="lg:text-left"><Link to="/contact" state={{ topic: 'פנייה תקשורתית' }} className="btn btn-primary">יצירת קשר לתקשורת</Link></div>
        </div>
      </section>
    </div>
  )
}
