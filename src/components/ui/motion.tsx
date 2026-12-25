import { useEffect, useRef, useState, Children, type ReactNode, type CSSProperties } from 'react'
import { prefersReducedMotion } from '../../lib/motion'

/** Fires once when the element scrolls into view. */
export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(() => prefersReducedMotion())
  useEffect(() => {
    if (inView || !ref.current) return
    if (!('IntersectionObserver' in window)) { setInView(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect() } }, { threshold })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [inView, threshold])
  return [ref, inView] as const
}

/** Headline whose words rise out of a mask one after another. */
export function SplitText({ text, className = '', as: Tag = 'h1', children }: {
  text: string; className?: string; as?: 'h1' | 'h2' | 'p' | 'span'; children?: ReactNode
}) {
  const [ref, inView] = useInView<HTMLHeadingElement>(0.1)
  const words = text.split(/\s+/).filter(Boolean)
  return (
    <Tag ref={ref} className={`split ${inView ? 'in' : ''} ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="w"><span style={{ '--d': `${i * 80}ms` } as CSSProperties}>{w}</span></span>{' '}
        </span>
      ))}
      {children}
    </Tag>
  )
}

/** Counts from 0 to the number inside `value`, keeping prefix/suffix (₪, +, %, K). */
export function CountUp({ value, className = '', duration = 1800 }: { value: string; className?: string; duration?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.3)
  const m = value.match(/\d[\d,]*(\.\d+)?/)
  const target = m ? parseFloat(m[0].replace(/,/g, '')) : 0
  const dec = m?.[1] ? m[1].length - 1 : 0
  const [n, setN] = useState(() => (prefersReducedMotion() || !m ? target : 0))
  useEffect(() => {
    if (!inView || !m || prefersReducedMotion()) { setN(target); return }
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration)
      setN(target * (1 - Math.pow(1 - p, 4)))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target, duration])
  if (!m) return <span className={className}>{value}</span>
  const pre = value.slice(0, m.index), post = value.slice((m.index ?? 0) + m[0].length)
  const text = pre + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post
  return <span ref={ref} className={`ltr ${className}`} aria-label={value}>{text}</span>
}

/** Cycles through words in place. */
export function RotatingWords({ words, interval = 2600 }: { words: string[]; interval?: number }) {
  const [k, setK] = useState(0)
  const [prev, setPrev] = useState(-1)
  useEffect(() => {
    if (prefersReducedMotion() || words.length < 2) return
    const id = setInterval(() => setK(c => { setPrev(c); return (c + 1) % words.length }), interval)
    return () => clearInterval(id)
  }, [words.length, interval])
  return (
    <span className="rot" aria-live="off">
      {words.map((w, i) => <span key={w} className={i === k ? 'on' : i === prev ? 'out' : ''} aria-hidden={i !== k}>{w}</span>)}
    </span>
  )
}

const FIG_PATHS = (
  <>
    <circle cx="78" cy="46" r="17" />
    <path d="M54 220V102q0-30 24-30t24 30v118z" />
    <path d="M98 112q14 16 22 30" stroke="rgba(10,25,48,.9)" strokeWidth="9" strokeLinecap="round" fill="none" />
    <circle cx="134" cy="118" r="12" />
    <path d="M118 220v-66q0-20 16-20t16 20v66z" />
  </>
)

/** Image with a branded duotone fallback scene when there is no photo. */
export function Photo({ src, alt = '', caption, className = '', style, variant = 0, figure = true }: {
  src?: string | null; alt?: string; caption?: string; className?: string; style?: CSSProperties; variant?: number; figure?: boolean
}) {
  return (
    <div className={`photo ${className}`} style={style}>
      {src ? <img src={src} alt={alt} loading="lazy" /> : (
        <>
          <div className="art" style={{ '--ax': `${[72, 30, 60, 82][variant % 4]}%` } as CSSProperties} />
          {figure && <svg className="fig" viewBox="0 0 200 220" aria-hidden="true">{FIG_PATHS}</svg>}
        </>
      )}
      {caption && <span className="cap">{caption}</span>}
    </div>
  )
}

export function Marquee({ items, ink = false }: { items: string[]; ink?: boolean }) {
  return (
    <div className={`marquee ${ink ? 'ink' : ''}`} aria-label={items.join(', ')}>
      <div className="track" aria-hidden="true">
        {[...items, ...items].map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  )
}

/** Auto-advancing slides with progress dots. */
export function Carousel({ children, interval = 6000 }: { children: ReactNode; interval?: number }) {
  const slides = Children.toArray(children)
  const [k, setK] = useState(0)
  useEffect(() => {
    if (prefersReducedMotion() || slides.length < 2) return
    const id = setTimeout(() => setK(c => (c + 1) % slides.length), interval)
    return () => clearTimeout(id)
  }, [k, slides.length, interval])
  return (
    <div>
      <div className="carousel">
        {slides.map((s, i) => <div key={i} className={`slide ${i === k ? 'on' : ''}`} aria-hidden={i !== k}>{s}</div>)}
      </div>
      <div className="dots">
        {slides.map((_, i) => <button key={`${i}-${k}`} type="button" className={i === k ? 'on' : ''} onClick={() => setK(i)} aria-label={`המלצה ${i + 1}`} />)}
      </div>
    </div>
  )
}
