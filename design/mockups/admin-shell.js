// Admin sidebar shared by the admin mockups: <aside id="admin-side" data-on="hub"></aside>
document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('admin-side');
  if (!el) return;
  const on = el.dataset.on;
  const item = (k, l, extra = '') => `<li class="${k === on ? 'on' : ''}"><span>${l}</span>${extra}</li>`;
  el.className = 'app-side';
  el.innerHTML = `
    <div class="brand" style="align-items:center"><img src="../../../public/logo.png" alt="לצדכם" style="height:48px;width:auto"><span class="en">ניהול</span></div>
    <ul class="side-nav">
      ${item('hub', 'סקירה')}
      ${item('dashboard', 'נתונים וגרפים')}
      ${item('users', 'משתמשים', '<span class="meta num">1,284</span>')}
      ${item('grants', 'מענקים', '<span class="tag clay num">7</span>')}
      <li class="grp">תוכן</li>
      <li>מאמרים</li><li>ווביינרים</li><li>פסיקות</li>
      <li class="grp">חזרה</li>
      <li>לאתר הציבורי</li>
    </ul>
    <div style="position:absolute;bottom:24px;display:flex;gap:10px;align-items:center"><span class="avatar">נב</span><div><b style="font-size:var(--step-sm)">מנהל מערכת</b><p class="meta">יציאה</p></div></div>`;
  el.style.position = 'relative';
});
