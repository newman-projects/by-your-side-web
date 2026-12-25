// Site-wide motion that only adds classes (never rewrites text React owns):
// - elements matching REVEAL fade up when they scroll into view, staggered among siblings
// - elements matching WATCH get `.in` when visible (charts, meters, markers)
// - `.spot` surfaces get a cursor-following glow
// - a scroll progress bar runs along the top
// New nodes (route changes, data arriving) are picked up by a MutationObserver.

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const REVEAL = [
  '[data-reveal]', '.reveal-kids > *', '.index-row', '.stat', '.panel', '.panel-quiet', '.photo',
  '.table tbody tr', '.page-head .lead', '.section .h2',
].join(',')
const WATCH = '.rv, .mark, [data-inview]'
const SPOT = '.panel, .panel-quiet, a.card'

let started = false

export function initMotion() {
  if (started || typeof window === 'undefined') return
  started = true
  const reduce = prefersReducedMotion()

  const fire = (el: Element) => {
    el.classList.add('in')
    el.dispatchEvent(new CustomEvent('inview'))
  }
  const io = reduce || !('IntersectionObserver' in window)
    ? null
    : new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting) { fire(e.target); io!.unobserve(e.target) }
        }
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' })

  const scan = (root: ParentNode) => {
    root.querySelectorAll<HTMLElement>(REVEAL).forEach(el => {
      if (el.dataset.mo || el.closest('[data-no-reveal]')) return
      el.dataset.mo = '1'
      const parent = el.parentElement
      const sibs = parent ? Array.from(parent.children).filter(s => s.matches(REVEAL)) : [el]
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 6) * 80}ms`)
      el.classList.add('rv')
    })
    root.querySelectorAll<HTMLElement>(SPOT).forEach(el => el.classList.add('spot'))
    root.querySelectorAll<HTMLElement>(WATCH).forEach(el => {
      if (el.dataset.mw) return
      el.dataset.mw = '1'
      if (io) io.observe(el); else fire(el)
    })
  }

  let queued = false
  const queue = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; scan(document) })
  }
  scan(document)
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true })

  document.addEventListener('pointermove', e => {
    const t = (e.target as Element | null)?.closest?.('.spot') as HTMLElement | null
    if (!t) return
    const r = t.getBoundingClientRect()
    t.style.setProperty('--mx', `${e.clientX - r.left}px`)
    t.style.setProperty('--my', `${e.clientY - r.top}px`)
  }, { passive: true })

  const bar = document.createElement('div')
  bar.className = 'progress'
  bar.setAttribute('aria-hidden', 'true')
  document.body.appendChild(bar)
  const onScroll = () => {
    const h = document.documentElement
    bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)})`
  }
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}
