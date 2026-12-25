// Shared chrome for the mockups. Each page sets <body data-nav="..."> and
// includes <div id="header"></div> ... <div id="footer"></div>.
const I = {
  phone: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  arrow: '<svg class="icon" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  user: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  search: '<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  cal: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  pin: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  mail: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  clock: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  doc: '<svg class="icon" viewBox="0 0 24 24"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  bag: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8a3 3 0 0 1 6 0"/></svg>',
  chat: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  photo: '<svg class="ph" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 7"/></svg>',
  plus: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  chev: '<svg class="icon" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="m15 6-6 6 6 6"/></svg>',
};
window.I = I;

const NAV = [
  ['home', 'בית'], ['about', 'אודות'], ['services', 'שירותים'], ['groups', 'קבוצות'],
  ['community', 'קהילה'], ['articles', 'מאמרים'], ['guides', 'מדריכים'], ['contact', 'צרו קשר'],
];

function header(active) {
  return `
  <div class="utility"><div class="wrap">
    <span>צריכים לדבר עכשיו? <b>קו התמיכה פתוח א׳–ה׳, 20:00–00:00</b></span>
    <span style="display:flex;gap:20px;align-items:center">
      <a href="#">מוקד חירום</a>
      <span class="num">052-7090457</span>
    </span>
  </div></div>
  <header class="site-header"><div class="wrap">
    <a class="brand" href="#"><img src="../../../public/logo.png" alt="לצדכם — העמותה למען הגברים בישראל" style="height:56px;width:auto;display:block"></a>
    <nav class="nav">${NAV.map(([k, l]) => `<a class="${k === active ? 'on' : ''}" href="#">${l}</a>`).join('')}</nav>
    <div class="header-actions">
      <a class="btn btn-sm btn-secondary" href="#">כניסה</a>
      <a class="btn btn-sm btn-primary" href="#">תרומה</a>
    </div>
  </div></header>`;
}

function footer() {
  return `
  <footer class="site-footer"><div class="wrap">
    <div class="footer-grid">
      <div>
        <div class="brand" style="margin-bottom:14px"><img src="../../../public/logo.png" alt="לצדכם" style="height:84px;width:auto;display:block"></div>
        <p class="muted" style="font-size:var(--step-sm);max-width:42ch">מרכז לתמיכה מקצועית, ליווי משפטי וטיפול לאבות גרושים ולגברים נפגעי אלימות. פועלים ב-11 ערים בישראל.</p>
      </div>
      <div><h4>האתר</h4><ul><li>אודות</li><li>שירותים</li><li>קבוצות תמיכה</li><li>מאמרים ומדריכים</li><li>בתקשורת</li></ul></div>
      <div><h4>לקבל עזרה</h4><ul><li>מוקד חירום</li><li>פסיקות בית משפט</li><li>מחקרים</li><li>התנדבות</li><li>תרומה</li></ul></div>
      <div><h4>משרד ראשי</h4><ul>
        <li>מצדה 9, בני ברק</li>
        <li class="num">052-7090457</li>
        <li>office.letsidchem@gmail.com</li>
        <li>א׳–ה׳, 08:30–14:30</li>
      </ul></div>
    </div>
    <div class="footer-bottom"><span>© 2026 לצדכם — עמותה רשומה</span><span>הצהרת נגישות · מדיניות פרטיות</span></div>
  </div></footer>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const h = document.getElementById('header');
  const f = document.getElementById('footer');
  if (h) h.outerHTML = header(document.body.dataset.nav);
  if (f) f.outerHTML = footer();
  document.querySelectorAll('[data-i]').forEach(el => { el.innerHTML = I[el.dataset.i] || ''; });
  document.querySelectorAll('.photo').forEach(el => { if (!el.innerHTML.trim()) el.innerHTML = I.photo; });
});
