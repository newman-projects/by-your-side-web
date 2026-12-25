import { Link } from 'react-router-dom'
import { CountUp, Photo } from '../components/ui/motion'
import { LineChart } from '../components/ui/charts'
import { PageHead, SectionHead } from '../components/ui/page'

const branches: [string, string][] = [
  ['בני ברק', 'משרד ראשי'], ['תל אביב', 'קבוצות וייעוץ'], ['ירושלים', 'קבוצות וייעוץ'], ['ראשון לציון', 'ייעוץ'],
  ['רמת גן', 'ייעוץ'], ['מודיעין', 'קבוצה'], ['פרדס חנה', 'קבוצה'], ['טבריה', 'ייעוץ'],
  ['גוש עציון', 'קבוצה'], ['כפר מל״ל', 'ייעוץ'], ['נהריה', 'ייעוץ'],
]

const audience = [
  ['אבות גרושים', 'בכל שלבי ההליך — לפני ההחלטה, בזמן הדיונים ואחרי.'],
  ['גברים נפגעי אלימות', 'אלימות פיזית, רגשית או כלכלית בתוך המשפחה.'],
  ['קורבנות ניכור הורי', 'אבות שהקשר עם ילדיהם נפגע או נותק.'],
  ['מתמודדים עם האשמות שווא', 'ליווי רגשי ומשפטי בזמן חקירה והליכים.'],
  ['חיילי מילואים ומשפחותיהם', 'מענה ייעודי לזוגות ומשפחות אחרי שירות ממושך.'],
  ['גברים בהליכי גירושין מורכבים', 'מקרים עם רכוש, הגירה או מעורבות רשויות.'],
]

const values = [
  ['אמפתיה', 'כל גבר ראוי לשמיעה, לכבוד ולטיפול מקצועי.'],
  ['קהילה', 'תמיכה הדדית של אבות שעברו את אותה דרך.'],
  ['נגישות', 'שירותים ב-11 ערים, ובווידאו לכל מקום בארץ.'],
  ['מקצועיות', 'עובדים סוציאליים, פסיכולוגים ומשפטנים מוסמכים.'],
]

export default function About() {
  return (
    <div>
      <PageHead eyebrow="אודות" title="עמותה שקמה כי לאבות לא היה לאן לפנות."
        lead="לצדכם פועלת יותר מעשור ומלווה אבות גרושים וגברים נפגעי אלימות — מקצועית, בלי שיפוט, ובמחיר שאפשר לעמוד בו." />

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-10 items-center">
          <Photo caption="צוות העמותה, בני ברק" style={{ height: 420 }} />
          <div>
            <p className="eyebrow"><span className="idx">01</span> המשימה</p>
            <h2 className="h2 mt-2.5">כל אבא ראוי <span className="mark">לתמיכה ולהזדמנות</span></h2>
            <p className="text-muted mt-4">לצדכם הוקמה מתוך הכרה שאבות רבים בישראל מוצאים את עצמם לבד מול מערכת מסובכת של גירושין, ניכור הורי, משמורת וסוגיות משפטיות — בלי תמיכה מקצועית ומותאמת.</p>
            <p className="text-muted mt-3">אנחנו מספקים מרחב בטוח ומכבד שבו גברים יכולים לקבל עזרה, לשתף, ולחזור לתפקד כאבות טובים ואנשים שלמים.</p>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="stats">
          {[['2,000+', 'גברים שליווינו'], ['10+', 'שנות פעילות'], ['11', 'סניפים בארץ'], ['50+', 'מטפלים ומתנדבים']].map(([v, l]) => (
            <div key={l} className="stat"><div className="v"><CountUp value={v} /></div><div className="l">{l}</div></div>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[4fr_8fr] gap-10">
          <div>
            <p className="eyebrow"><span className="idx">02</span> צמיחה</p>
            <h2 className="h2 mt-2.5">עשור של עבודה</h2>
            <p className="text-muted mt-3">מעמותה עם מטפל אחד בבני ברק — ל-50 מטפלים ומתנדבים ב-11 ערים.</p>
          </div>
          <div className="panel">
            <LineChart values={[1, 2, 4, 7, 11, 15, 22, 30, 38, 46, 52]} labels={['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026']} />
            <p className="meta">מטפלים ומתנדבים לפי שנה · להמחשה</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead idx="03" eyebrow="למי אנחנו עוזרים" title="קהל היעד" lead="אנחנו לא שואלים מי צודק. אנחנו שואלים מה צריך כדי שתחזרו לעמוד על הרגליים." />
          <div className="rule-top">
            {audience.map(([t, d], i) => (
              <div key={t} className="index-row">
                <span className="n">{String(i + 1).padStart(2, '0')}</span><span className="h3">{t}</span><span className="text-muted">{d}</span><span />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10">
          <div><p className="eyebrow"><span className="idx">04</span> העקרונות שלנו</p><h2 className="h2 mt-2.5">איך אנחנו עובדים</h2></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 reveal-kids">
            {values.map(([t, d]) => (
              <div key={t} className="py-6 border-t border-line"><h3 className="h3">{t}</h3><p className="text-muted">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10">
          <div>
            <p className="eyebrow"><span className="idx">05</span> סניפים</p>
            <h2 className="h2 mt-2.5">אנחנו בכל הארץ</h2>
            <p className="text-muted mt-3">פנו אלינו וקבלו ייעוץ ראשוני ללא עלות.</p>
            <Link to="/contact" className="btn btn-primary mt-6">יצירת קשר</Link>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {branches.map(([c, k]) => (
              <li key={c} className="flex justify-between py-3 border-b border-line text-[.95rem]"><span>{c}</span><span className="text-muted">{k}</span></li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
