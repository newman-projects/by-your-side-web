// Motion + charts for the mockups. Load after shared.js.
// Charts are declared in markup:
//   <div class="lc" data-values="1,2,3" data-labels="a,b,c" data-prefix="₪" data-suffix="K"></div>
//   <div class="donut" data-values="48,22" data-labels="x,y" data-center="2,000+" data-sub="אבות"></div>
//   <span class="spark" data-values="1,3,2,5"></span>
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const COLORS = ['#0b5cab', '#f0962e', '#8cb43c', '#14233d', '#6aa6e6', '#c3cbd8'];
  let uid = 0;
  const nums = el => (el.dataset.values || '').split(',').map(Number);
  const svg = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };
  const smooth = pts => pts.map((p, i) => {
    if (!i) return `M${p[0]},${p[1]}`;
    const [x0, y0] = pts[i - 1]; const xm = (x0 + p[0]) / 2;
    return `C${xm},${y0} ${xm},${p[1]} ${p[0]},${p[1]}`;
  }).join(' ');

  function lineChart(el) {
    const v = nums(el), labels = (el.dataset.labels || '').split(',');
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const W = 640, H = +(el.dataset.height || 240), pt = 28, pb = 30, px = 8;
    const max = Math.max(...v) * 1.12, min = 0;
    const x = i => px + i * (W - 2 * px) / (v.length - 1);
    const y = val => pt + (H - pt - pb) * (1 - (val - min) / (max - min));
    const pts = v.map((val, i) => [x(i), y(val)]);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', dir: 'ltr' });
    const id = `g${++uid}`;
    const defs = svg('defs', {}, s);
    const lg = svg('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svg('stop', { offset: '0', 'stop-color': '#f0962e', 'stop-opacity': '.45' }, lg);
    svg('stop', { offset: '1', 'stop-color': '#f0962e', 'stop-opacity': '0' }, lg);
    for (let g = 0; g <= 3; g++) {
      const gy = pt + g * (H - pt - pb) / 3;
      svg('line', { x1: px, x2: W - px, y1: gy, y2: gy, stroke: '#dde3eb', 'stroke-dasharray': g === 3 ? '' : '3 5' }, s);
    }
    const d = smooth(pts);
    svg('path', { class: 'area', d: `${d} L${x(v.length - 1)},${H - pb} L${x(0)},${H - pb} Z`, fill: `url(#${id})` }, s);
    svg('path', { class: 'line', d, fill: 'none', stroke: '#0b5cab', 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1 }, s);
    pts.forEach(([px_, py], i) => {
      const g = svg('g', { class: 'pt' }, s);
      svg('rect', { x: px_ - 20, y: 0, width: 40, height: H, fill: 'transparent' }, g);
      const last = i === pts.length - 1;
      const c = svg('circle', { class: 'dot', cx: px_, cy: py, r: last ? 6 : 4, fill: last ? '#0b5cab' : '#ffffff', stroke: '#0b5cab', 'stroke-width': 2 }, g);
      c.style.setProperty('--d', `${600 + i * 120}ms`);
      const tip = svg('g', { class: 'tip' }, g);
      const label = `${pre}${v[i].toLocaleString('en-US')}${suf}`;
      const tw = 14 + label.length * 8;
      svg('rect', { x: px_ - tw / 2, y: py - 40, width: tw, height: 26, rx: 6, fill: '#14233d' }, tip);
      const t = svg('text', { x: px_, y: py - 22, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 13, 'font-weight': 700, 'font-family': 'Assistant' }, tip);
      t.textContent = '⁦' + label + '⁩';
      if (last) tip.style.opacity = 1;
      if (labels[i]) {
        const lt = svg('text', { x: px_, y: H - 8, 'text-anchor': 'middle', fill: '#5b6678', 'font-size': 12, 'font-family': 'Assistant' }, s);
        lt.textContent = labels[i];
      }
    });
    el.appendChild(s);
  }

  function donut(el) {
    const v = nums(el), labels = (el.dataset.labels || '').split(',');
    const total = v.reduce((a, b) => a + b, 0);
    const r = 70, C = 2 * Math.PI * r;
    const s = svg('svg', { viewBox: '0 0 180 180', width: 180, height: 180, direction: 'ltr' });
    svg('circle', { cx: 90, cy: 90, r, fill: 'none', stroke: '#e4e9f0', 'stroke-width': 22 }, s);
    let acc = 0;
    const segs = v.map((val, i) => {
      const len = (val / total) * C;
      const c = svg('circle', { class: 'seg', cx: 90, cy: 90, r, fill: 'none', stroke: COLORS[i % COLORS.length], 'stroke-width': 22,
        'stroke-dasharray': `0 ${C}`, 'stroke-dashoffset': -acc, transform: 'rotate(-90 90 90)' }, s);
      c.style.setProperty('--d', `${i * 180}ms`);
      acc += len;
      return [c, `${Math.max(len - 2, 0)} ${C}`];
    });
    if (el.dataset.center) {
      const t = svg('text', { x: 90, y: el.dataset.sub ? 92 : 100, 'text-anchor': 'middle', 'font-family': 'Rubik', 'font-size': 30, fill: '#14233d' }, s);
      t.textContent = '⁦' + el.dataset.center + '⁩';
      if (el.dataset.sub) { const st = svg('text', { x: 90, y: 114, 'text-anchor': 'middle', 'font-family': 'Assistant', 'font-size': 12, fill: '#5b6678' }, s); st.textContent = el.dataset.sub; }
    }
    const ul = document.createElement('ul');
    ul.innerHTML = v.map((val, i) => `<li><i style="background:${COLORS[i % COLORS.length]}"></i><span>${labels[i] || ''}</span><b>${Math.round(val / total * 100)}%</b></li>`).join('');
    el.append(s, ul);
    el._run = () => segs.forEach(([c, dash]) => c.setAttribute('stroke-dasharray', dash));
    if (reduce) el._run();
  }

  function spark(el) {
    const v = nums(el), W = +(el.dataset.w || 96), H = +(el.dataset.h || 28);
    const max = Math.max(...v), min = Math.min(...v);
    const pts = v.map((val, i) => [i * W / (v.length - 1), 3 + (H - 6) * (1 - (val - min) / (max - min || 1))]);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, dir: 'ltr' });
    svg('path', { class: 'line', d: smooth(pts), fill: 'none', stroke: el.dataset.color || '#0b5cab', 'stroke-width': 2, 'stroke-linecap': 'round', pathLength: 1 }, s);
    const [lx, ly] = pts[pts.length - 1];
    svg('circle', { cx: lx, cy: ly, r: 3, fill: el.dataset.color || '#0b5cab' }, s);
    el.appendChild(s);
  }

  function countUp(el) {
    const txt = el.textContent.trim();
    const m = txt.match(/\d[\d,]*(\.\d+)?/);
    if (!m || /[:\/]/.test(txt)) return;
    const target = parseFloat(m[0].replace(/,/g, ''));
    const dec = m[1] ? m[1].length - 1 : 0;
    const pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length);
    const fmt = n => pre + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post;
    if (reduce) return;
    el.style.minWidth = `${el.offsetWidth}px`;
    el.textContent = fmt(0);
    el._run = () => {
      const t0 = performance.now(), dur = 1800;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(target * e);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
  }

  function splitWords(el) {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) return frag.appendChild(document.createTextNode(p));
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = p; s.style.setProperty('--d', `${i++ * 80}ms`);
          w.appendChild(s); frag.appendChild(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && !c.classList.contains('rot') && c.tagName !== 'BR') {
        walk(c);
      }
    });
    walk(el);
    el.classList.add('split');
  }

  const FIG = '<svg class="fig" viewBox="0 0 200 220"><circle cx="78" cy="46" r="17"/><path d="M54 220V102q0-30 24-30t24 30v118z"/><path d="M98 112q14 16 22 30" stroke="rgba(10,25,48,.9)" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="134" cy="118" r="12"/><path d="M118 220v-66q0-20 16-20t16 20v66z"/></svg>';

  document.addEventListener('DOMContentLoaded', () => {
    // photos
    document.querySelectorAll('.photo').forEach((p, i) => {
      p.innerHTML = `<div class="art" style="--ax:${[72, 30, 60, 82][i % 4]}%"></div>${p.dataset.nofig ? '' : FIG}`;
    });
    // charts
    document.querySelectorAll('.lc').forEach(lineChart);
    document.querySelectorAll('.donut').forEach(donut);
    document.querySelectorAll('.spark').forEach(spark);
    document.querySelectorAll('.chart').forEach(c => c.querySelectorAll('i').forEach((b, k) => b.style.setProperty('--d', `${k * 90}ms`)));
    // headlines + counters
    document.querySelectorAll('h1.display').forEach(splitWords);
    document.querySelectorAll('.stat .v, .kpi .v, .fact .v, .chip b, [data-count]').forEach(countUp);
    // reveal targets, staggered among siblings
    const sel = '.section-head > *, .page-head .grid > *:not(:first-child), .index-row, .stat, .plan, .panel, .panel-quiet, .web-row, .art, .gd, .svc, .fact, .step, .post, .pr, table.t tbody tr, .val, .city, .impact, .kpi, .navrow, .ci, blockquote, .section h2.h2, .lc, .donut, .photo, .rv-me';
    document.querySelectorAll(sel).forEach(el => {
      if (el.closest('.hero-art, .chip, .app-side')) return;
      const sibs = [...el.parentElement.children].filter(s => s.matches(sel));
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 6) * 80}ms`);
      el.classList.add('rv');
    });
    document.querySelectorAll('.panel, .plan, .panel-quiet').forEach(p => p.classList.add('spot'));

    const watch = '.rv, .split, .chart, .bar, .lc, .donut, .spark, .mark, .stat .v, .kpi .v, .fact .v, .chip b, [data-count]';
    const fire = el => { el.classList.add('in'); el._run && el._run(); };
    if (reduce || !('IntersectionObserver' in window)) {
      document.querySelectorAll(watch).forEach(fire);
    } else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fire(e.target); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
      document.querySelectorAll(watch).forEach(el => io.observe(el));
    }

    // rotating words
    document.querySelectorAll('.rot').forEach(r => {
      const items = [...r.children]; let k = 0; items[0].classList.add('on');
      if (reduce || items.length < 2) return;
      setInterval(() => {
        items[k].classList.replace('on', 'out');
        const prev = items[k]; setTimeout(() => prev.classList.remove('out'), 650);
        k = (k + 1) % items.length; items[k].classList.add('on');
      }, 2600);
    });
    // carousels
    document.querySelectorAll('.carousel').forEach(c => {
      const slides = [...c.querySelectorAll('.slide')], dots = [...(c.parentElement.querySelector('.dots')?.children || [])];
      let k = 0;
      const show = n => { slides.forEach((s, i) => s.classList.toggle('on', i === n)); dots.forEach((d, i) => { d.classList.remove('on'); void d.offsetWidth; d.classList.toggle('on', i === n); }); };
      show(0);
      if (!reduce) setInterval(() => show(k = (k + 1) % slides.length), 6000);
      dots.forEach((d, i) => d.addEventListener('click', () => show(k = i)));
    });
    // spotlight
    document.addEventListener('pointermove', e => {
      const t = e.target.closest?.('.spot'); if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`); t.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    // scroll progress + header
    const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
    const header = document.querySelector('.site-header');
    const onScroll = () => {
      const h = document.documentElement; const p = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight);
      bar.style.transform = `scaleX(${p})`;
      header && header.classList.toggle('scrolled', h.scrollTop > 40);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  });
})();
