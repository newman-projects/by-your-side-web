import { useId, type CSSProperties } from 'react'
import { useInView } from './motion'

export const CHART_COLORS = ['#0b5cab', '#f0962e', '#8cb43c', '#14233d', '#6aa6e6', '#c3cbd8']
const LRI = '⁦', PDI = '⁩'

const smooth = (pts: [number, number][]) => pts.map((p, i) => {
  if (!i) return `M${p[0]},${p[1]}`
  const [x0, y0] = pts[i - 1]
  const xm = (x0 + p[0]) / 2
  return `C${xm},${y0} ${xm},${p[1]} ${p[0]},${p[1]}`
}).join(' ')

const fmt = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 })

/** Smooth line + area chart. Hover a point for its value; the last point is labelled. */
export function LineChart({ values, labels = [], prefix = '', suffix = '', height = 240 }: {
  values: number[]; labels?: string[]; prefix?: string; suffix?: string; height?: number
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  const id = useId().replace(/:/g, '')
  if (values.length < 2) return <p className="meta">אין מספיק נתונים להצגת גרף.</p>
  const W = 640, H = height, pt = 28, pb = 30, px = 10
  const max = Math.max(...values, 1) * 1.12
  const x = (i: number) => px + i * (W - 2 * px) / (values.length - 1)
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / max)
  const pts = values.map((v, i) => [x(i), y(v)] as [number, number])
  const d = smooth(pts)
  return (
    <div ref={ref} className={`lc ${inView ? 'in' : ''}`}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" direction="ltr" role="img" aria-label={labels.map((l, i) => `${l}: ${prefix}${fmt(values[i])}${suffix}`).join(', ')}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f0962e" stopOpacity=".42" />
            <stop offset="1" stopColor="#f0962e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map(g => {
          const gy = pt + g * (H - pt - pb) / 3
          return <line key={g} x1={px} x2={W - px} y1={gy} y2={gy} stroke="#dde3eb" strokeDasharray={g === 3 ? undefined : '3 5'} />
        })}
        <path className="area" d={`${d} L${x(values.length - 1)},${H - pb} L${x(0)},${H - pb} Z`} fill={`url(#${id})`} />
        <path className="line" d={d} fill="none" stroke="#0b5cab" strokeWidth={3} strokeLinecap="round" pathLength={1} />
        {pts.map(([cx, cy], i) => {
          const last = i === pts.length - 1
          const label = `${prefix}${fmt(values[i])}${suffix}`
          const tw = 16 + label.length * 8
          return (
            <g key={i} className={`pt ${last ? 'last' : ''}`}>
              <rect x={cx - 20} y={0} width={40} height={H} fill="transparent" />
              <circle className="dot" cx={cx} cy={cy} r={last ? 6 : 4} fill={last ? '#0b5cab' : '#fff'} stroke="#0b5cab" strokeWidth={2} style={{ '--d': `${600 + i * 110}ms` } as CSSProperties} />
              <g className="tip">
                <rect x={cx - tw / 2} y={cy - 40} width={tw} height={26} rx={6} fill="#14233d" />
                <text x={cx} y={cy - 22} textAnchor="middle" fill="#fff" fontSize={13} fontWeight={700} fontFamily="Assistant">{LRI + label + PDI}</text>
              </g>
              {labels[i] && <text x={cx} y={H - 8} textAnchor="middle" fill="#5b6678" fontSize={12} fontFamily="Assistant">{labels[i]}</text>}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** Donut with legend. `center` is drawn in the hole. */
export function Donut({ values, labels, center, sub, stacked = false, size = 180 }: {
  values: number[]; labels: string[]; center?: string; sub?: string; stacked?: boolean; size?: number
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  const total = values.reduce((a, b) => a + b, 0) || 1
  const r = 70, C = 2 * Math.PI * r
  let acc = 0
  return (
    <div ref={ref} className="donut" style={{ display: 'grid', gridTemplateColumns: stacked ? '1fr' : `${size}px 1fr`, gap: 24, alignItems: 'center', justifyItems: stacked ? 'center' : undefined }}>
      <svg viewBox="0 0 180 180" width={size} height={size} direction="ltr" role="img" aria-label={labels.map((l, i) => `${l} ${Math.round(values[i] / total * 100)}%`).join(', ')}>
        <circle cx={90} cy={90} r={r} fill="none" stroke="#e4e9f0" strokeWidth={22} />
        {values.map((v, i) => {
          const len = v / total * C
          const off = -acc
          acc += len
          return (
            <circle key={i} className="donut-seg" cx={90} cy={90} r={r} fill="none" stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={22}
              strokeDasharray={inView ? `${Math.max(len - 2, 0)} ${C}` : `0 ${C}`} strokeDashoffset={off} transform="rotate(-90 90 90)"
              style={{ '--d': `${i * 180}ms` } as CSSProperties} />
          )
        })}
        {center && <text x={90} y={sub ? 94 : 100} textAnchor="middle" fontFamily="Rubik" fontWeight={600} fontSize={28} fill="#14233d">{LRI + center + PDI}</text>}
        {sub && <text x={90} y={116} textAnchor="middle" fontFamily="Assistant" fontSize={12} fill="#5b6678">{sub}</text>}
      </svg>
      <ul className="w-full text-[.875rem]">
        {values.map((v, i) => (
          <li key={i} className="grid grid-cols-[12px_1fr_auto] gap-2.5 items-center py-2 border-b border-line">
            <i className="w-3 h-3 rounded-[3px]" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
            <span>{labels[i]}</span>
            <b className="tabular">{Math.round(v / total * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Tiny trend line. */
export function Spark({ values, color = '#0b5cab', w = 90, h = 26 }: { values: number[]; color?: string; w?: number; h?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.2)
  if (values.length < 2) return null
  const max = Math.max(...values), min = Math.min(...values)
  const pts = values.map((v, i) => [i * w / (values.length - 1), 3 + (h - 6) * (1 - (v - min) / (max - min || 1))] as [number, number])
  const [lx, ly] = pts[pts.length - 1]
  return (
    <span ref={ref} className={`spark inline-block align-middle ${inView ? 'in' : ''}`} aria-hidden="true">
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} direction="ltr" style={{ overflow: 'visible', display: 'block' }}>
        <path className="line" d={smooth(pts)} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" pathLength={1} />
        <circle cx={lx} cy={ly} r={3} fill={color} />
      </svg>
    </span>
  )
}

/** Vertical bars; the last bar is highlighted. */
export function Bars({ values, labels = [], height = 180 }: { values: number[]; labels?: string[]; height?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  const max = Math.max(...values, 1)
  return (
    <div>
      <div ref={ref} className={`bars ${inView ? 'in' : ''}`} style={{ height }}>
        {values.map((v, i) => (
          <div key={i} title={`${labels[i] ?? ''} ${fmt(v)}`}>
            <b>{fmt(v)}</b>
            <i style={{ height: `${Math.max(3, v / max * 82)}%`, '--d': `${i * 80}ms` } as CSSProperties} />
          </div>
        ))}
      </div>
      {labels.length > 0 && <div className="bars-x">{labels.map((l, i) => <span key={i}>{l}</span>)}</div>}
    </div>
  )
}

/** Horizontal progress meter (0–1). */
export function Meter({ value, color, height = 8, className = '' }: { value: number; color?: string; height?: number; className?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.2)
  return (
    <div ref={ref} className={`meter ${inView ? 'in' : ''} ${className}`} style={{ height }} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
    </div>
  )
}
