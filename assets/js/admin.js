/* ============ پنل مدیریت بازرگانی وطنی — رابط کاربری کامل (نمایشی) ============ */
window.AdminPanel = (() => {
'use strict';

/* ---------- ابزارها ---------- */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = str => String(str == null ? '' : str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa  = n => Number(n || 0).toLocaleString('fa-IR');
const faPrice = n => fa(n) + ' تومان';
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const faToday = () => { try { return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(new Date()); } catch (e) { return ''; } };
const catById = id => VT_CATEGORIES.find(c => c.id === id) || VT_CATEGORIES[0];

/* ---------- Store ---------- */
const Store = {
  get(k, def){ try { const v = localStorage.getItem('vt_' + k); return v ? JSON.parse(v) : def; } catch(e) { return def; } },
  set(k, v){ try { localStorage.setItem('vt_' + k, JSON.stringify(v)); } catch(e) {} },
  products(){ return this.get('products', VT_PRODUCTS); },
  saveProducts(p){ this.set('products', p); },
  messages(){ return this.get('messages', []); },
  saveMessages(m){ this.set('messages', m); },
  inquiries(){ return this.get('inquiries', []); },
  saveInquiries(i){ this.set('inquiries', i); },
  users(){ return this.get('users', {}); },
  session(){ return this.get('session', null); },
  logout(){ localStorage.removeItem('vt_session'); },
  settings(){ return Object.assign({}, VT_SETTINGS, this.get('settings', {})); },
  saveSettings(s){ this.set('settings', s); },
  unread(){ return this.messages().filter(m => !m.read).length + this.inquiries().filter(i => !i.read).length; },
};

/* ---------- آیکون‌ها ---------- */
const IC = {
  dash:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>',
  box:'<svg viewBox="0 0 24 24"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
  tag:'<svg viewBox="0 0 24 24"><path d="M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4Z"/><circle cx="7" cy="7" r="1.5"/></svg>',
  msg:'<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  users:'<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  exit:'<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  edit:'<svg viewBox="0 0 24 24"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M9 11l3 3L22 4"/></svg>',
  bell:'<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  burger:'<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  close:'<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  eye:'<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  phone:'<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  reset:'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
};
const THEME_BTN = '<button class="m-theme theme-toggle m-theme--chip" type="button" aria-label="تغییر تم روز و شب"><span class="m-theme__ico"><svg class="m-theme__moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg><svg class="m-theme__sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span><span class="m-theme__label">تم شب</span></button>';

/* ---------- حالت ---------- */
const S = { tab: 'dashboard', pq: '', pcat: 'all', psort: 'name', mfilter: 'all', ifilter: 'all' };
let root, body, sess;

const TABS = [
  { id:'dashboard', label:'داشبورد', icon:IC.dash, group:'پیشخوان' },
  { id:'products',  label:'محصولات',  icon:IC.box,  group:'فروشگاه' },
  { id:'inquiries', label:'درخواست‌های قیمت', icon:IC.tag, group:'فروشگاه', badge:'inq' },
  { id:'messages',  label:'پیام‌ها',  icon:IC.msg,  group:'ارتباطات', badge:'msg' },
  { id:'customers', label:'مشتریان',  icon:IC.users, group:'ارتباطات' },
  { id:'settings',  label:'تنظیمات سایت', icon:IC.gear, group:'سیستم' },
];

function toast(msg, type){
  const zone = $('#toast-zone');
  if (!zone) return;
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'err' ? ' err' : '');
  t.innerHTML = '<span class="m-dot" aria-hidden="true"></span><span>' + msg + '</span>';
  zone.appendChild(t);
  if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from(t, { y: 14, opacity: 0, duration: .35, ease: 'power2.out' });
  setTimeout(() => t.remove(), 3400);
}
function openModal(html){
  const ov = $('#modal-overlay'), box = $('#modal-box');
  if (!ov || !box) return;
  box.innerHTML = html;
  ov.classList.add('open');
  window.lenis?.stop();
  $$('[data-close]', box).forEach(b => b.addEventListener('click', closeModal));
}
function closeModal(){ $('#modal-overlay')?.classList.remove('open'); window.lenis?.start(); }
function confirmModal(text, onOk){
  openModal(
    '<div class="modal-head"><h3>تأیید عملیات</h3><button class="icon-btn" data-close aria-label="بستن">' + IC.close + '</button></div>' +
    '<p class="m-text-2" style="margin-bottom:24px">' + text + '</p>' +
    '<div class="form-actions"><button class="m-btn-2" data-close><span class="m-btn-2__label">انصراف</span></button>' +
    '<button class="m-btn" id="cfm-ok"><span class="m-btn__label">تأیید و انجام</span></button></div>');
  $('#cfm-ok').addEventListener('click', () => { closeModal(); onOk && onOk(); });
}

/* ---------- اسکلت پنل ---------- */
function skeleton(){
  const nav = TABS.map(t =>
    '<button class="adm-link" data-tab="' + t.id + '" type="button">' + t.icon + '<span>' + t.label + '</span>' +
    (t.badge ? '<span class="adm-pill" data-badge="' + t.badge + '" hidden></span>' : '') + '</button>').join('');
  root.innerHTML =
    '<div class="adm">' +
      '<aside class="adm-side" id="adm-side">' +
        '<div class="adm-brand"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="19" cy="6" r="4" fill="var(--adm-accent)"/><rect x="11" y="12" width="7" height="14" rx="2" fill="currentColor"/><rect x="1" y="14" width="7" height="2.4" rx="1.2" fill="var(--adm-accent)" opacity=".55"/><rect x="3" y="19.5" width="5" height="2.4" rx="1.2" fill="var(--adm-accent)" opacity=".35"/></svg><div><b>بازرگانی وطنی</b><small>پنل مدیریت</small></div></div>' +
        '<nav class="adm-nav">' + nav + '</nav>' +
        '<div class="adm-side__foot">' + THEME_BTN +
        '<button class="adm-link adm-exit" id="adm-exit" type="button">' + IC.exit + '<span>خروج از حساب</span></button></div>' +
      '</aside>' +
      '<div class="adm-main">' +
        '<header class="adm-topbar">' +
          '<button class="adm-burger" id="adm-burger" type="button" aria-label="منو">' + IC.burger + '</button>' +
          '<div class="adm-topbar__head"><h1 id="adm-title">داشبورد</h1><p class="adm-topbar__date num">' + faToday() + '</p></div>' +
          '<div class="adm-topbar__tools">' +
            '<div class="adm-bell" id="adm-bell"><button class="adm-bell__btn" type="button" aria-label="اعلان‌ها">' + IC.bell + '<span class="adm-bell__count" id="adm-bellcount" hidden></span></button>' +
            '<div class="adm-bell__menu" id="adm-bellmenu" hidden></div></div>' +
            '<div class="adm-user"><span class="adm-user__avatar">' + esc((sess.name || 'م').charAt(0)) + '</span><div><b>' + esc(sess.name) + '</b><small>مدیر فروشگاه</small></div></div>' +
          '</div>' +
        '</header>' +
        '<div class="adm-body" id="adm-body"></div>' +
      '</div>' +
    '</div>';
}

/* ---------- اعلان‌ها ---------- */
function bell(){
  const msgs = Store.messages().filter(m => !m.read), inqs = Store.inquiries().filter(i => !i.read);
  const count = $('#adm-bellcount');
  const n = msgs.length + inqs.length;
  if (count){ count.textContent = fa(n); count.hidden = !n; }
  const items = [
    ...inqs.slice(0, 4).map(i => ({ icon:IC.tag, text:'درخواست قیمت «' + i.productName + '» از ' + i.name, tab:'inquiries' })),
    ...msgs.slice(0, 4).map(m => ({ icon:IC.msg, text:'پیام «' + m.subject + '» از ' + m.name, tab:'messages' })),
  ].slice(0, 6);
  const menu = $('#adm-bellmenu');
  if (menu) menu.innerHTML = '<div class="adm-bell__head">اعلان‌های جدید <span class="adm-pill">' + fa(n) + '</span></div>' +
    (items.length ? items.map(it => '<button class="adm-bell__item" data-go="' + it.tab + '" type="button">' + it.icon + '<span>' + esc(it.text) + '</span></button>').join('') :
      '<p class="adm-bell__empty">اعلان تازه‌ای ندارید — همه چیز خوانده شده است.</p>');
}

/* ---------- داشبورد ---------- */
function dash(){
  const msgs = Store.messages(), inqs = Store.inquiries(), prods = Store.products();
  const stock = prods.filter(p => p.stock).length;
  const max = Math.max(...VT_CHART.values);
  const cats = VT_CATEGORIES.map(c => ({ t: c.title, n: prods.filter(p => p.cat === c.id).length })).filter(x => x.n);
  const feed = [
    ...inqs.slice(0, 4).map(i => ({ ic:IC.tag, t:'درخواست قیمت «' + esc(i.productName) + '»', who:esc(i.name), d:esc(i.date), unread:!i.read, tab:'inquiries' })),
    ...msgs.slice(0, 4).map(m => ({ ic:IC.msg, t:'پیام «' + esc(m.subject) + '»', who:esc(m.name), d:esc(m.date), unread:!m.read, tab:'messages' })),
  ].slice(0, 6);
  const stats = [
    { ic:IC.box,   v: fa(prods.length), l:'محصول ثبت‌شده', sub: fa(stock) + ' قلم موجود' },
    { ic:IC.tag,   v: fa(inqs.length),  l:'درخواست استعلام', sub: fa(inqs.filter(i => !i.read).length) + ' خوانده‌نشده' },
    { ic:IC.msg,   v: fa(msgs.length),  l:'پیام مشتریان',   sub: fa(msgs.filter(m => !m.read).length) + ' خوانده‌نشده' },
    { ic:IC.users, v: fa(3500),         l:'مشتری فعال',     sub: 'نمایشی — ۳۱ استان' },
  ];
  return '<div class="adm-stats">' +
      stats.map(st => '<div class="adm-stat"><span class="adm-stat__ico">' + st.ic + '</span><div><span class="adm-stat__v num">' + st.v + '</span><span class="adm-stat__l">' + st.l + '</span></div><small class="adm-stat__sub">' + st.sub + '</small></div>').join('') +
    '</div>' +
    '<div class="adm-grid2">' +
      '<section class="adm-panel"><header class="adm-panel__head"><h2>روند درخواست‌های قیمت</h2><span class="adm-chip">۶ ماه اخیر — نمایشی</span></header>' +
        '<div class="adm-bars" id="adm-chart">' +
          VT_CHART.months.map((m, i) => '<div class="adm-bar"><span class="num">' + fa(VT_CHART.values[i]) + '</span><i data-h="' + Math.round(VT_CHART.values[i] / max * 100) + '%"></i><b>' + m + '</b></div>').join('') +
        '</div></section>' +
      '<section class="adm-panel"><header class="adm-panel__head"><h2>ترکیب موجودی انبار</h2><span class="adm-chip">به تفکیک گروه</span></header>' +
        '<div class="adm-donutwrap"><svg class="adm-donut" viewBox="0 0 140 140" aria-hidden="true">' +
          '<circle class="adm-donut__track" cx="70" cy="70" r="54"/>' +
          cats.map((cseg, i) => {
            const total = cats.reduce((a, b2) => a + b2.n, 0) || 1;
            const C = 2 * Math.PI * 54, frac = cseg.n / total;
            const off = -(cats.slice(0, i).reduce((a, b2) => a + b2.n, 0) / total) * C;
            return '<circle class="adm-donut__seg" cx="70" cy="70" r="54" stroke-dasharray="' + (frac * C - 3).toFixed(1) + ' ' + (C - frac * C + 3).toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" data-seg="' + i + '"/>';
          }).join('') +
        '</svg><ul class="adm-donut__legend">' + cats.map((cseg, i) => '<li data-seg="' + i + '"><i></i>' + esc(cseg.t) + ' <b class="num">' + fa(cseg.n) + '</b></li>').join('') + '</ul></div>' +
      '</section>' +
    '</div>' +
    '<div class="adm-grid2 adm-grid2--feed">' +
      '<section class="adm-panel"><header class="adm-panel__head"><h2>آخرین رویدادها</h2><span class="adm-chip">پیام‌ها و درخواست‌ها</span></header>' +
        '<ul class="adm-feed">' +
        (feed.length ? feed.map(f => '<li class="adm-feed__item' + (f.unread ? ' unread' : '') + '"><span class="adm-feed__ico">' + f.ic + '</span><div><p>' + f.t + '</p><small>' + f.who + ' · ' + f.d + '</small></div><button class="adm-mini" data-go="' + f.tab + '" type="button">مشاهده</button></li>').join('') :
          '<li class="adm-feed__item"><div><p>هنوز رویدادی ثبت نشده است.</p></div></li>') +
        '</ul></section>' +
      '<section class="adm-panel"><header class="adm-panel__head"><h2>عملیات سریع</h2></header>' +
        '<div class="adm-quick">' +
          '<button class="adm-quick__btn" data-act="add-product" type="button">' + IC.plus + 'افزودن محصول</button>' +
          '<button class="adm-quick__btn" data-act="go-inquiries" type="button">' + IC.tag + 'بررسی درخواست‌ها</button>' +
          '<button class="adm-quick__btn" data-act="go-messages" type="button">' + IC.msg + 'پاسخ به پیام‌ها</button>' +
          '<button class="adm-quick__btn" data-act="go-settings" type="button">' + IC.gear + 'تنظیمات تماس</button>' +
        '</div>' +
        '<p class="adm-note" style="margin-top:18px">این پنل نمایشی است؛ داده‌ها فقط در مرورگر شما ذخیره می‌شوند و با بازنشانی مرورگر به حالت اولیه برمی‌گردند.</p>' +
      '</section>' +
    '</div>';
}
function animateDash(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || reduce) { $$('#adm-chart .adm-bar i').forEach(b => b.style.height = b.dataset.h); return; }
  gsap.from('#adm-body > *', { opacity: 0, y: 20, duration: .55, stagger: .06, ease: 'power3.out' });
  const bars = $$('#adm-chart .adm-bar i');
  bars.forEach(b => { b.style.height = b.dataset.h; });
  gsap.from(bars, { height: '3%', duration: .9, delay: .2, stagger: .06, ease: 'power3.out' });
  const segs = $$('.adm-donut__seg');
  segs.forEach(sg => {
    const C = 2 * Math.PI * 54;
    const [dash] = sg.getAttribute('stroke-dasharray').split(' ').map(Number);
    const target = parseFloat(sg.getAttribute('stroke-dashoffset'));
    const dashOff = sg.getAttribute('stroke-dashoffset');
    sg.style.strokeDasharray = '0 ' + C;
    gsap.to(sg, { duration: 1, delay: .25, ease: 'power2.out', onUpdate: function(){}, onStart: function(){
      sg.style.transition = 'stroke-dasharray 1s cubic-bezier(.3,.8,.3,1) ' + (0.25 + 0.06 * segs.indexOf(sg)) + 's';
      requestAnimationFrame(() => { sg.style.strokeDasharray = dash + ' ' + Math.max(0, C - dash); });
    }});
  });
}

/* ---------- محصولات ---------- */
function prods(){
  let items = Store.products().slice();
  if (S.pcat !== 'all') items = items.filter(p2 => p2.cat === S.pcat);
  if (S.pq) items = items.filter(p2 => (p2.name + ' ' + p2.desc).includes(S.pq));
  if (S.psort === 'cheap') items.sort((a, b) => a.price - b.price);
  if (S.psort === 'expensive') items.sort((a, b) => b.price - a.price);
  if (S.psort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
  return '<div class="adm-toolbar">' +
      '<div class="adm-search">' + IC.eye + '<input id="ap-q" type="search" placeholder="جستجوی محصول…" value="' + esc(S.pq) + '"></div>' +
      '<select id="ap-cat" aria-label="دسته">' + '<option value="all">همه دسته‌ها</option>' + VT_CATEGORIES.map(c2 => '<option value="' + c2.id + '"' + (S.pcat === c2.id ? ' selected' : '') + '>' + c2.title + '</option>').join('') + '</select>' +
      '<select id="ap-sort" aria-label="ترتیب"><option value="name"' + (S.psort === 'name' ? ' selected' : '') + '>بر اساس نام</option><option value="cheap"' + (S.psort === 'cheap' ? ' selected' : '') + '>ارزان‌ترین</option><option value="expensive"' + (S.psort === 'expensive' ? ' selected' : '') + '>گران‌ترین</option></select>' +
      '<button class="adm-btn adm-btn--accent" id="prod-add" type="button">' + IC.plus + 'افزودن محصول</button>' +
    '</div>' +
    '<section class="adm-panel"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>محصول</th><th>دسته</th><th>قیمت</th><th>موجودی</th><th>عملیات</th></tr></thead><tbody>' +
      (items.length ? items.map(p2 =>
        '<tr><td><div class="td-prod"><img src="' + p2.img + '" alt=""><div><b>' + esc(p2.name) + '</b><small>کد: ' + p2.id + (p2.badge ? ' · ' + esc(p2.badge) : '') + '</small></div></div></td>' +
        '<td><span class="adm-chip">' + catById(p2.cat).title + '</span></td>' +
        '<td class="num" style="font-weight:700">' + faPrice(p2.price) + '</td>' +
        '<td><label class="sw"><input type="checkbox" data-stock="' + p2.id + '"' + (p2.stock ? ' checked' : '') + '><span></span></label></td>' +
        '<td><div class="act"><button class="icon-btn" data-edit="' + p2.id + '" aria-label="ویرایش">' + IC.edit + '</button>' +
        '<button class="icon-btn danger" data-del="' + p2.id + '" aria-label="حذف">' + IC.trash + '</button></div></td></tr>').join('') :
        '<tr><td colspan="5"><div class="adm-empty">' + IC.box + '<p>محصولی مطابق جستجو پیدا نشد.</p></div></td></tr>') +
    '</tbody></table></div></section>';
}
function productForm(p2){
  const isNew = !p2;
  p2 = p2 || { id: null, name: '', cat: 'fifth', price: '', img: 'assets/img/fifth-wheel.jpg', stock: true, badge: '', desc: '', specs: {}, brands: [] };
  const spec = k => esc(p2.specs[k] || '');
  const IMGS = [['assets/img/fifth-wheel.jpg','چرخ پنجم'],['assets/img/axle.jpg','اکسل / دیفرانسیل'],['assets/img/housing.jpg','پوسته‌ها'],['assets/img/mandel.jpg','مندل و براکت'],['assets/img/hub.jpg','کاسه و هاب']];
  openModal(
    '<div class="modal-head"><h3>' + (isNew ? 'افزودن محصول جدید' : 'ویرایش محصول') + '</h3><button class="icon-btn" data-close aria-label="بستن">' + IC.close + '</button></div>' +
    '<form id="prod-form" class="form-grid">' +
      '<label class="m-field full"><span class="m-field__label">نام محصول</span><input class="m-field__input" name="name" required value="' + esc(p2.name) + '"></label>' +
      '<label class="m-field"><span class="m-field__label">دسته‌بندی</span><select class="m-field__input" name="cat">' + VT_CATEGORIES.map(c2 => '<option value="' + c2.id + '"' + (p2.cat === c2.id ? ' selected' : '') + '>' + c2.title + '</option>').join('') + '</select></label>' +
      '<label class="m-field"><span class="m-field__label">تصویر</span><select class="m-field__input" name="img">' + IMGS.map(o => '<option value="' + o[0] + '"' + (p2.img === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>' +
      '<label class="m-field"><span class="m-field__label">قیمت (تومان)</span><input class="m-field__input" name="price" required inputmode="numeric" value="' + esc(p2.price) + '"></label>' +
      '<label class="m-field"><span class="m-field__label">برچسب (اختیاری)</span><input class="m-field__input" name="badge" value="' + esc(p2.badge) + '"></label>' +
      '<label class="m-field full sw-field"><input type="checkbox" name="stock" id="f-stock"' + (p2.stock ? ' checked' : '') + '><span class="m-field__label" style="margin:0">موجود در انبار</span></label>' +
      '<label class="m-field full"><span class="m-field__label">توضیحات</span><textarea class="m-field__input" name="desc" rows="3">' + esc(p2.desc) + '</textarea></label>' +
      '<label class="m-field"><span class="m-field__label">جنس</span><input class="m-field__input" name="s1" value="' + spec('جنس') + '"></label>' +
      '<label class="m-field"><span class="m-field__label">سازگاری</span><input class="m-field__input" name="s2" value="' + spec('سازگاری') + '"></label>' +
      '<label class="m-field"><span class="m-field__label">گارانتی</span><input class="m-field__input" name="s3" value="' + spec('گارانتی') + '"></label>' +
      '<label class="m-field"><span class="m-field__label">وزن</span><input class="m-field__input" name="s4" value="' + spec('وزن') + '"></label>' +
      '<label class="m-field full"><span class="m-field__label">برندهای سازگار (با ویرگول)</span><input class="m-field__input" name="brands" value="' + esc(p2.brands.join('، ')) + '"></label>' +
      '<div class="form-actions full"><button class="m-btn" type="submit"><span class="m-btn__label">ذخیره محصول</span></button></div>' +
    '</form>');
  $('#prod-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!e.target.reportValidity()) return;
    const f = new FormData(e.target);
    const obj = {
      id: p2.id || uid(),
      name: String(f.get('name')).trim(),
      cat: f.get('cat'),
      price: Number(String(f.get('price')).replace(/[^\d]/g, '')) || 0,
      img: f.get('img'),
      stock: !!f.get('stock'),
      badge: String(f.get('badge')).trim(),
      desc: String(f.get('desc')).trim() || '—',
      specs: { 'جنس': f.get('s1') || '—', 'سازگاری': f.get('s2') || '—', 'گارانتی': f.get('s3') || '—', 'وزن': f.get('s4') || '—' },
      brands: String(f.get('brands')).split(/[،,]/).map(x => x.trim()).filter(Boolean),
    };
    const list = Store.products();
    const idx = list.findIndex(x => x.id === obj.id);
    if (idx >= 0) list[idx] = obj; else list.unshift(obj);
    Store.saveProducts(list);
    closeModal();
    toast('محصول با موفقیت ذخیره شد.');
    render();
  });
}

/* ---------- پیام‌ها و درخواست‌ها ---------- */
function msgs(){
  const list = Store.messages().filter(m => S.mfilter === 'all' || !m.read);
  return '<div class="adm-toolbar">' +
      '<div class="adm-seg" role="tablist"><button class="' + (S.mfilter === 'all' ? 'on' : '') + '" data-mf="all" type="button">همه (' + fa(Store.messages().length) + ')</button>' +
      '<button class="' + (S.mfilter === 'unread' ? 'on' : '') + '" data-mf="unread" type="button">خوانده‌نشده (' + fa(Store.messages().filter(m => !m.read).length) + ')</button></div>' +
    '</div>' +
    (list.length ? list.map(m =>
      '<section class="adm-panel msg-card' + (m.read ? '' : ' unread') + '">' +
        '<header class="adm-panel__head"><div class="msg-top"><b>' + esc(m.name) + '</b><span class="adm-chip">' + esc(m.subject) + '</span></div><span class="m-date">' + esc(m.date) + '</span></header>' +
        '<p class="adm-msgtext">' + esc(m.text) + '</p>' +
        '<footer class="adm-msgfoot"><a class="adm-mini adm-mini--accent num" href="tel:+' + esc(String(m.phone).replace(/[^\d]/g, '')) + '">' + IC.phone + esc(m.phone) + '</a>' +
        '<div class="act">' + (m.read ? '' : '<button class="adm-mini" data-mread="' + m.id + '" type="button">' + IC.check + 'خوانده شد</button>') +
        '<button class="adm-mini danger" data-mdel="' + m.id + '" type="button">' + IC.trash + 'حذف</button></div></footer>' +
      '</section>').join('') :
      '<div class="adm-empty">' + IC.msg + '<p>پیامی در این فیلتر وجود ندارد.</p></div>');
}
function inqs(){
  const list = Store.inquiries().filter(i => S.ifilter === 'all' || !i.read);
  return '<div class="adm-toolbar">' +
      '<div class="adm-seg" role="tablist"><button class="' + (S.ifilter === 'all' ? 'on' : '') + '" data-if="all" type="button">همه (' + fa(Store.inquiries().length) + ')</button>' +
      '<button class="' + (S.ifilter === 'unread' ? 'on' : '') + '" data-if="unread" type="button">خوانده‌نشده (' + fa(Store.inquiries().filter(i => !i.read).length) + ')</button></div>' +
    '</div>' +
    (list.length ? list.map(i =>
      '<section class="adm-panel msg-card' + (i.read ? '' : ' unread') + '">' +
        '<header class="adm-panel__head"><div class="msg-top"><b>' + esc(i.name) + '</b><span class="adm-chip">' + esc(i.productName || '—') + '</span><span class="adm-chip">تعداد: ' + esc(i.qty) + '</span></div><span class="m-date">' + esc(i.date) + '</span></header>' +
        (i.note ? '<p class="adm-msgtext">' + esc(i.note) + '</p>' : '') +
        '<footer class="adm-msgfoot"><a class="adm-mini adm-mini--accent num" href="tel:+' + esc(String(i.phone).replace(/[^\d]/g, '')) + '">' + IC.phone + esc(i.phone) + '</a>' +
        '<div class="act">' + (i.read ? '' : '<button class="adm-mini" data-iread="' + i.id + '" type="button">' + IC.check + 'خوانده شد</button>') +
        '<button class="adm-mini danger" data-idel="' + i.id + '" type="button">' + IC.trash + 'حذف</button></div></footer>' +
      '</section>').join('') :
      '<div class="adm-empty">' + IC.tag + '<p>درخواستی در این فیلتر وجود ندارد.</p></div>');
}

/* ---------- مشتریان ---------- */
function customers(){
  const users = Store.users();
  const rows = Object.entries(users).map(([u, ob]) =>
    '<tr><td><div class="td-prod"><span class="adm-avatar">' + esc((ob.name || 'م').charAt(0)) + '</span><div><b>' + esc(ob.name) + '</b><small>ثبت‌نام: ' + esc(ob.date || '—') + '</small></div></div></td>' +
    '<td class="num">' + esc(u) + '</td><td><span class="adm-chip">مشتری</span></td><td>—</td></tr>').join('');
  return '<section class="adm-panel"><header class="adm-panel__head"><h2>مشتریان ثبت‌نام‌شده</h2><span class="adm-chip num">' + fa(Object.keys(users).length) + ' نفر</span></header>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>مشتری</th><th>موبایل</th><th>نقش</th><th>آخرین سفارش</th></tr></thead><tbody>' +
    (rows || '<tr><td colspan="4"><div class="adm-empty">' + IC.users + '<p>هنوز مشتری ثبت‌نام نکرده است؛ ثبت‌نام از صفحه ورود انجام می‌شود.</p></div></td></tr>') +
    '</tbody></table></div></section>' +
    '<section class="adm-panel"><header class="adm-panel__head"><h2>حساب مدیر</h2></header>' +
    '<div class="tbl-wrap"><table class="tbl"><tbody><tr><td><div class="td-prod"><span class="adm-avatar" style="background:var(--adm-accent);color:#151515">م</span><div><b>مدیر سایت</b><small>حساب داخلی سیستم</small></div></div></td><td class="num">admin</td><td><span class="adm-chip adm-chip--accent">مدیر</span></td><td>—</td></tr></tbody></table></div>' +
    '<p class="adm-note" style="margin-top:16px">داده‌های مشتریان در مرورگر ذخیره می‌شود؛ در نسخه واقعی به سرور متصل خواهد شد.</p></section>';
}

/* ---------- تنظیمات ---------- */
function settingsTab(){
  const st = Store.settings();
  return '<div class="adm-grid2">' +
    '<section class="adm-panel"><header class="adm-panel__head"><h2>اطلاعات تماس فروشگاه</h2></header>' +
      '<form id="set-form" class="form-grid">' +
        '<label class="m-field"><span class="m-field__label">تلفن نمایشی</span><input class="m-field__input" name="phone" value="' + esc(st.phone) + '"></label>' +
        '<label class="m-field"><span class="m-field__label">تلفن بین‌الملل (بدون +)</span><input class="m-field__input" name="phoneRaw" value="' + esc(st.phoneRaw) + '" dir="ltr"></label>' +
        '<label class="m-field"><span class="m-field__label">واتساپ (با کد کشور)</span><input class="m-field__input" name="whatsapp" value="' + esc(st.whatsapp) + '" dir="ltr"></label>' +
        '<label class="m-field full"><span class="m-field__label">آدرس فروشگاه</span><input class="m-field__input" name="address" value="' + esc(st.address) + '"></label>' +
        '<label class="m-field full"><span class="m-field__label">ساعات کاری</span><input class="m-field__input" name="hours" value="' + esc(st.hours) + '"></label>' +
        '<div class="form-actions full"><button class="m-btn" type="submit"><span class="m-btn__label">ذخیره تنظیمات</span></button></div>' +
      '</form></section>' +
    '<section class="adm-panel"><header class="adm-panel__head"><h2>منطقه خطر</h2><span class="adm-chip">با احتیاط</span></header>' +
      '<p class="adm-note" style="margin-bottom:18px">این عملیات‌ها داده‌های نمایشی مرورگر را به حالت اولیه برمی‌گردانند و قابل بازگشت نیستند.</p>' +
      '<div class="adm-danger">' +
        '<button class="adm-mini danger" data-reset="products" type="button">' + IC.reset + 'بازنشانی محصولات نمونه</button>' +
        '<button class="adm-mini danger" data-reset="messages" type="button">' + IC.reset + 'پاک کردن همه پیام‌ها</button>' +
        '<button class="adm-mini danger" data-reset="inquiries" type="button">' + IC.reset + 'پاک کردن همه درخواست‌ها</button>' +
        '<button class="adm-mini danger" data-reset="all" type="button">' + IC.reset + 'بازنشانی کامل داده‌ها</button>' +
      '</div>' +
    '</section>' +
  '</div>';
}

/* ---------- رندر ---------- */
function badges(){
  const mu = Store.messages().filter(m => !m.read).length, iu = Store.inquiries().filter(i => !i.read).length;
  const bm = $('[data-badge="msg"]'), bi = $('[data-badge="inq"]');
  if (bm){ bm.textContent = fa(mu); bm.hidden = !mu; }
  if (bi){ bi.textContent = fa(iu); bi.hidden = !iu; }
  bell();
}
function render(){
  badges();
  $$('.adm-link[data-tab]').forEach(x => x.classList.toggle('active', x.dataset.tab === S.tab));
  const t = TABS.find(x => x.id === S.tab);
  $('#adm-title').textContent = t ? t.label : '';
  if (S.tab === 'dashboard') { body.innerHTML = dash(); animateDash(); }
  else if (S.tab === 'products') { body.innerHTML = prods(); bindProducts(); }
  else if (S.tab === 'messages') { body.innerHTML = msgs(); bindList('m'); }
  else if (S.tab === 'inquiries') { body.innerHTML = inqs(); bindList('i'); }
  else if (S.tab === 'customers') { body.innerHTML = customers(); }
  else { body.innerHTML = settingsTab(); bindSettings(); }
}
function bindProducts(){
  $('#ap-q').addEventListener('input', e => { S.pq = e.target.value.trim(); render(); const q2 = $('#ap-q'); q2.focus(); });
  $('#ap-cat').addEventListener('change', e => { S.pcat = e.target.value; render(); });
  $('#ap-sort').addEventListener('change', e => { S.psort = e.target.value; render(); });
  $('#prod-add').addEventListener('click', () => productForm(null));
  $$('[data-stock]').forEach(sw => sw.addEventListener('change', () => {
    const list = Store.products(), it = list.find(x => x.id === sw.dataset.stock);
    if (it){ it.stock = sw.checked; Store.saveProducts(list); toast('موجودی «' + it.name + '» به‌روزرسانی شد.'); }
  }));
  $$('[data-edit]').forEach(b => b.addEventListener('click', () => productForm(Store.products().find(x => x.id === b.dataset.edit))));
  $$('[data-del]').forEach(b => b.addEventListener('click', () => {
    const p2 = Store.products().find(x => x.id === b.dataset.del);
    confirmModal('محصول «' + esc(p2.name) + '» حذف شود؟', () => { Store.saveProducts(Store.products().filter(x => x.id !== p2.id)); toast('محصول حذف شد.'); render(); });
  }));
}
function bindList(kind){
  const seg = $$('.adm-seg button');
  seg.forEach(b => b.addEventListener('click', () => { if (kind === 'm') S.mfilter = b.dataset.mf; else S.ifilter = b.dataset.if; render(); }));
  $$('[data-mread]').forEach(b => b.addEventListener('click', () => { const l = Store.messages(), it = l.find(x => x.id === b.dataset.mread); if (it) it.read = true; Store.saveMessages(l); render(); }));
  $$('[data-mdel]').forEach(b => b.addEventListener('click', () => confirmModal('این پیام حذف شود؟', () => { Store.saveMessages(Store.messages().filter(x => x.id !== b.dataset.mdel)); toast('پیام حذف شد.'); render(); })));
  $$('[data-iread]').forEach(b => b.addEventListener('click', () => { const l = Store.inquiries(), it = l.find(x => x.id === b.dataset.iread); if (it) it.read = true; Store.saveInquiries(l); render(); }));
  $$('[data-idel]').forEach(b => b.addEventListener('click', () => confirmModal('این درخواست حذف شود؟', () => { Store.saveInquiries(Store.inquiries().filter(x => x.id !== b.dataset.idel)); toast('درخواست حذف شد.'); render(); })));
}
function bindSettings(){
  $('#set-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    Store.saveSettings({
      phone: f.get('phone').trim(), phoneRaw: f.get('phoneRaw').trim(), whatsapp: f.get('whatsapp').trim(),
      address: f.get('address').trim(), hours: f.get('hours').trim(),
    });
    toast('تنظیمات ذخیره شد و در کل سایت اعمال می‌شود.');
  });
  $$('[data-reset]').forEach(b => b.addEventListener('click', () => {
    const what = b.dataset.reset;
    const map = { products: 'محصولات نمونه', messages: 'همه پیام‌ها', inquiries: 'همه درخواست‌ها', all: 'تمام داده‌ها' };
    confirmModal(map[what] + ' به حالت اولیه برگرديد؟', () => {
      if (what === 'products') Store.saveProducts(VT_PRODUCTS);
      if (what === 'messages') Store.saveMessages([]);
      if (what === 'inquiries') Store.saveInquiries([]);
      if (what === 'all'){ Store.saveProducts(VT_PRODUCTS); Store.saveMessages([]); Store.saveInquiries([]); Store.saveUsers({}); localStorage.removeItem('vt_settings'); }
      toast('بازنشانی انجام شد.');
      render();
    });
  }));
}

/* ---------- اتصال سراسری ---------- */
function bind(){
  $$('.adm-link[data-tab]').forEach(l => l.addEventListener('click', () => { S.tab = l.dataset.tab; root.classList.remove('nav-open'); render(); }));
  $('#adm-exit').addEventListener('click', () => confirmModal('از حساب کاربری خارج می‌شوید؟', () => { Store.logout(); location.href = 'index.html'; }));
  $('#adm-burger').addEventListener('click', () => root.classList.toggle('nav-open'));
  const bellBtn = $('#adm-bell .adm-bell__btn'), menu = $('#adm-bellmenu');
  bellBtn.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('#adm-bell')) menu.hidden = true; });
  $$('[data-go]').forEach(b => b.addEventListener('click', () => { S.tab = b.dataset.go; menu.hidden = true; render(); }));
  $$('[data-act]').forEach(b => b.addEventListener('click', () => {
    const act = b.dataset.act;
    if (act === 'add-product') { S.tab = 'products'; render(); productForm(null); }
    else { S.tab = act.replace('go-', ''); render(); }
  }));
  $$('.adm-donut__legend li').forEach(li => {
    const seg = document.querySelector('.adm-donut__seg[data-seg="' + li.dataset.seg + '"]');
    if (!seg) return;
    li.addEventListener('mouseenter', () => seg.style.strokeWidth = '24');
    li.addEventListener('mouseleave', () => seg.style.strokeWidth = '');
  });
}

function init(){
  root = document.getElementById('adm-root');
  if (!root) return;
  sess = Store.session();
  if (!sess || sess.role !== 'admin'){ location.href = 'login.html'; return; }
  body = null;
  skeleton();
  body = $('#adm-body');
  bind();
  $('#adm-side .theme-toggle')?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('vt_theme', next); } catch (e) {}
    $$('.theme-toggle .m-theme__label').forEach(l => { l.textContent = next === 'night' ? 'تم روز' : 'تم شب'; });
  });
  render();
  window.addEventListener('storage', () => { if (document.getElementById('adm-root')) render(); });
}
document.addEventListener('click', e => { if (e.target && e.target.id === 'modal-overlay') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

return { init };
})();

if (document.getElementById('adm-root')) window.AdminPanel.init();
