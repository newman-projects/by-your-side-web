import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Phone, ArrowLeft, Check } from 'lucide-react'
import { servicesApi } from '../api/services'
import { articlesApi } from '../api/articles'
import { communityApi } from '../api/community'
import { SplitText, CountUp, RotatingWords, Photo, Marquee, Carousel } from '../components/ui/motion'
import { LineChart, Donut } from '../components/ui/charts'
import { SectionHead } from '../components/ui/page'
import PlanCards from '../components/PlanCards'
import { PHONE_DISPLAY, PHONE_TEL } from '../components/ui/PhoneContactModal'

const stats = [
  { value: '2,000+', label: 'אבות וגברים שליווינו' },
  { value: '11', label: 'ערים עם סניף או קבוצה' },
  { value: '10+', label: 'שנות פעילות' },
  { value: '50+', label: 'מטפלים ומתנדבים' },
]

const services = [
  { label: 'ייעוץ אישי', desc: 'פגישות אחד-על-אחד עם עובד סוציאלי מוסמך, פנים מול פנים או בווידאו.', go: 'לפרטים', to: '/services' },
  { label: 'ייעוץ משפטי', desc: 'פגישה ראשונה ללא עלות בנושאי גירושין, משמורת, מזונות וניכור הורי.', go: 'לפרטים', to: '/services' },
  { label: 'קבוצות תמיכה', desc: 'מפגש שבועי של 8–12 אבות עם מנחה מקצועי. פועלות ב-5 ערים.', go: 'לוח קבוצות', to: '/groups' },
  { label: 'טיפול ושיקום', desc: 'תוכנית טיפולית לגברים שחוו אלימות פיזית או רגשית במשפחה.', go: 'לפרטים', to: '/services' },
  { label: 'סדנאות והרצאות', desc: 'הורות משותפת, ניהול כספים אחרי גירושין, תקשורת עם הילדים.', go: 'לפרטים', to: '/services' },
  { label: 'ווביינרים', desc: 'מפגשים מקוונים עם מומחים, פתוחים לכל אב מכל מקום בארץ.', go: 'ללוח המפגשים', to: '/community' },
]

const testimonials = [
  { text: 'קבוצת התמיכה עזרה לי להבין שאני לא לבד. יצאתי עם כלים להיות אבא טוב יותר.', who: 'אמיר ש., חיפה · קבוצת גירושין' },
  { text: 'הייעוץ המשפטי שינה את הדרך שבה ניגשתי לדיונים על המשמורת.', who: 'יוסי מ., ירושלים · ליווי משפטי' },
  { text: 'קיבלתי כלים להישאר נוכח בחיים של הילדים שלי, גם כשהכל התפרק.', who: 'דוד כ., תל אביב · ליווי אישי' },
]

const cities = ['תל אביב', 'ירושלים', 'חיפה', 'בני ברק', 'ראשון לציון', 'רמת גן', 'מודיעין', 'פרדס חנה', 'טבריה', 'גוש עציון', 'נהריה']
const outlets = ['ידיעות אחרונות', 'ערוץ 13', 'מאקו', 'הארץ', 'כאן 11', 'גלובס']

export default function Home() {
  const { data: plans } = useQuery({ queryKey: ['payment-plans'], queryFn: servicesApi.paymentPlans })
  const { data: articles } = useQuery({ queryKey: ['articles'], queryFn: articlesApi.list })
  const { data: webinars } = useQuery({ queryKey: ['webinars'], queryFn: () => communityApi.webinars(true) })
  const [lead, ...moreArticles] = articles ?? []

  return (
    <div>
      {/* ═══ hero ═══ */}
      <section className="py-14 md:py-20">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-12 items-center">
          <div>
            <p className="eyebrow" data-reveal><span className="live">ייעוץ ראשוני ללא עלות · דיסקרטי לחלוטין</span></p>
            <h1 className="display mt-5" style={{ fontSize: 'clamp(2.75rem, 6vw, 5rem)', lineHeight: 1.02 }}>
              <SplitText as="span" text="אתם לא לבד" className="block" />
              <RotatingWords words={['בגירושין.', 'בבית המשפט.', 'בלילות הקשים.', 'מול הילדים.']} />
            </h1>
            <p className="lead mt-6" data-reveal>
              עובדים סוציאליים, פסיכולוגים ומשפטנים מלווים אבות בכל שלב — מהשיחה הראשונה ועד חזרה לשגרה עם הילדים. <span className="mark">ייעוץ ראשוני ללא עלות.</span>
            </p>
            <div className="flex flex-wrap gap-3.5 mt-9" data-reveal>
              <Link to="/contact" className="btn btn-primary btn-lg">קביעת שיחת היכרות <ArrowLeft size={18} className="arrow" /></Link>
              <a href={PHONE_TEL} className="btn btn-secondary btn-lg"><Phone size={18} /><span className="ltr">{PHONE_DISPLAY}</span></a>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-8 meta" data-reveal>
              {['דיסקרטי לחלוטין', 'עמותה רשומה', 'מלגות למי שצריך'].map(t => (
                <li key={t} className="flex items-center gap-1.5"><Check size={16} className="text-success" />{t}</li>
              ))}
            </ul>
          </div>

          <div className="hero-art hidden md:block" aria-hidden="true">
            <svg viewBox="0 0 400 460" preserveAspectRatio="none">
              <path className="p" pathLength={1} stroke="#8cb43c" d="M-20 400 C 80 380, 90 260, 170 250 S 300 150, 420 60" />
              <path className="p" pathLength={1} stroke="#f0962e" style={{ '--d': '.7s' } as CSSProperties} d="M-20 430 C 90 410, 110 290, 190 280 S 320 180, 420 92" />
              <path className="p" pathLength={1} stroke="#4a9be0" style={{ '--d': '1s' } as CSSProperties} d="M-20 460 C 100 440, 130 320, 210 310 S 340 210, 420 124" />
              <path className="flow" pathLength={1} d="M-20 415 C 85 395, 100 275, 180 265 S 310 165, 420 76" />
            </svg>
            <div className="chip" style={{ top: 32, right: 28 }}><span className="meta">אבות שליווינו</span><b><CountUp value="2,000+" /></b></div>
            <div className="chip" style={{ top: 190, left: 24, '--d': '-2s' } as CSSProperties}><span className="live font-semibold">קו התמיכה פתוח הערב</span><span className="meta block">20:00–00:00</span></div>
            <div className="chip" style={{ bottom: 28, right: 40, '--d': '-4s' } as CSSProperties}><span className="meta">חזרו לתפקוד הורי מלא</span><b><CountUp value="85%" /></b></div>
          </div>
        </div>
      </section>

      <Marquee items={cities} />

      <div className="wrap mt-14">
        <div className="stats">
          {stats.map(s => <div key={s.label} className="stat"><div className="v"><CountUp value={s.value} /></div><div className="l">{s.label}</div></div>)}
        </div>
      </div>

      {/* ═══ services ═══ */}
      <section className="section">
        <div className="wrap">
          <SectionHead idx="01" eyebrow="שירותים" title={<>במה אנחנו <span className="mark">עוזרים</span></>} lead="כל שירות מתחיל בשיחה. רוב האבות מתחילים בייעוץ אישי ובקבוצת תמיכה." />
          <div className="rule-top">
            {services.map((s, i) => (
              <Link key={s.label} to={s.to} className="index-row">
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span className="h3">{s.label}</span>
                <span className="muted text-muted">{s.desc}</span>
                <span className="go">{s.go} ←</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ impact ═══ */}
      <section className="section">
        <div className="wrap">
          <SectionHead idx="02" eyebrow="ההשפעה" title="יותר אבות מוצאים אותנו כל שנה" lead="מספר האבות בליווי פעיל, ומה הביא אותם אלינו." />
          <div className="grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-6">
            <div className="panel">
              <div className="flex justify-between items-baseline gap-3"><h3 className="h3">אבות בליווי פעיל</h3><span className="tag tag-green">+24% השנה</span></div>
              <div className="mt-4"><LineChart values={[40, 70, 110, 150, 190, 240, 310, 380, 450, 540, 670]} labels={['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026']} /></div>
            </div>
            <div className="panel">
              <h3 className="h3">מה מביא אבות אלינו</h3>
              <div className="mt-5"><Donut values={[46, 22, 18, 14]} labels={['הליך גירושין', 'משמורת והסדרי שהות', 'אלימות במשפחה', 'ניכור הורי']} center="2,000+" sub="פניות" size={170} /></div>
            </div>
          </div>
          {/* TODO: replace with real figures from the backend when an impact endpoint exists */}
          <p className="meta mt-3">הנתונים בגרפים להמחשה.</p>
        </div>
      </section>

      {/* ═══ how it works ═══ */}
      <section className="section">
        <div className="wrap">
          <SectionHead idx="03" eyebrow="הדרך" title="מה קורה אחרי שפונים" lead="שלושה צעדים. בלי טפסים ארוכים ובלי רשימות המתנה לשיחה הראשונה." />
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 reveal-kids">
            {[
              ['שיחה של 15 דקות', 'מקשיבים, מבינים איפה אתם עומדים ומה דחוף.'],
              ['התאמה לאיש מקצוע', 'עובד סוציאלי, עורך דין או מנחה קבוצה — לפי הצורך.'],
              ['ליווי לאורך הדרך', 'פגישות, קבוצה שבועית ומענה בין המפגשים.'],
            ].map(([t, d], i) => (
              <li key={t} className="pt-5 border-t-2 border-ink">
                <span className="block font-[family-name:var(--font-display)] text-[2.75rem] leading-none text-brand mb-3 tabular">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3">{t}</h3>
                <p className="text-muted mt-1">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══ testimonials ═══ */}
      <section className="section dark">
        <div className="wrap grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-12 items-center">
          <div>
            <p className="eyebrow !text-[#9fb0c8]"><span className="idx !text-warm">04</span> מהאבות שליווינו</p>
            <div className="mt-5">
              <Carousel>
                {testimonials.map(t => (
                  <figure key={t.who}>
                    <span className="block font-[family-name:var(--font-display)] text-[9rem] leading-[.6] h-[70px] text-warm" aria-hidden="true">״</span>
                    <blockquote className="font-[family-name:var(--font-display)] font-medium text-white text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.32] max-w-[26ch]">{t.text}</blockquote>
                    <figcaption className="meta mt-5">{t.who}</figcaption>
                  </figure>
                ))}
              </Carousel>
            </div>
          </div>
          <Photo caption="אב ובתו" style={{ height: 400 }} />
        </div>
      </section>

      {/* ═══ webinars ═══ */}
      {webinars && webinars.length > 0 && (
        <section className="section">
          <div className="wrap grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10">
            <div>
              <p className="eyebrow"><span className="idx">05</span> מפגשים קרובים</p>
              <h2 className="h2 mt-2.5">ווביינרים פתוחים</h2>
              <p className="text-muted mt-3.5 max-w-[40ch]">שעה עם איש מקצוע, בזום. ההרשמה חינמית.</p>
              <Link to="/community" className="link inline-block mt-5">כל המפגשים</Link>
            </div>
            <div className="rule-top">
              {webinars.slice(0, 3).map((w, i) => {
                const d = new Date(w.scheduled_at)
                return (
                  <div key={w.id} className="index-row !grid-cols-[88px_1fr_auto] items-center" data-reveal>
                    <div className="tabular">
                      <div className="font-[family-name:var(--font-display)] font-semibold text-[2rem] leading-none">{String(d.getDate()).padStart(2, '0')}</div>
                      <div className="text-[.75rem] text-muted">{d.toLocaleDateString('he-IL', { month: 'long' })} · {d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    <div><b>{w.title}</b><p className="meta">{w.duration_minutes} דקות{w.description ? ` · ${w.description}` : ''}</p></div>
                    {w.meet_link
                      ? <a href={w.meet_link} target="_blank" rel="noopener noreferrer" className={`btn btn-sm ${i === 0 ? 'btn-primary' : 'btn-secondary'}`}>הצטרפות</a>
                      : <Link to="/community" className={`btn btn-sm ${i === 0 ? 'btn-primary' : 'btn-secondary'}`}>פרטים</Link>}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ═══ articles ═══ */}
      {lead && (
        <section className="section">
          <div className="wrap">
            <SectionHead idx="06" eyebrow="מאמרים" title="ידע שכדאי שיהיה לכם" lead="נכתבים על ידי אנשי המקצוע שלנו. בלי ז׳רגון." />
            <div className="grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-8">
              <Link to={`/articles/${lead.id}`} className="group block">
                <Photo src={lead.image_url} alt={lead.title} style={{ height: 360 }} className="transition-transform duration-500 group-hover:scale-[.985]" />
                <p className="meta mt-4">{new Date(lead.created_at).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })}</p>
                <h3 className="h2 !text-[1.5rem] mt-1.5 group-hover:text-brand transition-colors">{lead.title}</h3>
                {lead.subtitle && <p className="text-muted mt-2 max-w-[60ch]">{lead.subtitle}</p>}
              </Link>
              <div>
                {moreArticles.slice(0, 3).map(a => (
                  <Link key={a.id} to={`/articles/${a.id}`} className="index-row !grid-cols-[1fr_auto]">
                    <div><p className="meta">{new Date(a.created_at).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })}</p><h3 className="h3 mt-1">{a.title}</h3></div>
                    <span className="go">←</span>
                  </Link>
                ))}
                <Link to="/articles" className="link inline-block mt-6">לכל המאמרים</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══ plans ═══ */}
      {plans && plans.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead idx="07" eyebrow="מסלולי ליווי" title="כמה זה עולה" lead="השיחה הראשונה תמיד ללא עלות. למי שמתקשה — יש מלגות מקרן התרומות." />
            <PlanCards plans={plans.slice(0, 3)} />
          </div>
        </section>
      )}

      {/* ═══ closing ═══ */}
      <section className="section dark !py-24">
        <div className="wrap">
          <p className="font-[family-name:var(--font-display)] font-bold text-white text-[clamp(2.75rem,8.5vw,7.5rem)] leading-[.98] tracking-[-0.02em]" data-reveal>
            אף אב<br />לא צריך לעבור את זה <span className="text-warm">לבד.</span>
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-6 mt-10 items-end">
            <p className="text-[#c9d3e1] text-[1.125rem] max-w-[52ch]">₪150 מממנים מפגש קבוצה שלם לשמונה אבות. אפשר לתרום פעם אחת או כל חודש — או להתנדב עם המקצוע שלכם.</p>
            <div className="flex gap-3 lg:justify-end">
              <Link to="/donate" className="btn btn-warm btn-lg">תרומה <ArrowLeft size={18} className="arrow" /></Link>
              <Link to="/volunteer" className="btn btn-ghost btn-lg">התנדבות</Link>
            </div>
          </div>
        </div>
      </section>
      <Marquee items={outlets} ink />
    </div>
  )
}
