/* ============ منطق مشترک صفحات بازرگانی وطنی (فرانت‌اند نمایشی) ============ */
(() => {
'use strict';

/* ---------- ابزارها ---------- */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa  = n => Number(n || 0).toLocaleString('fa-IR');
const faPrice = n => fa(n) + ' تومان';
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const faToday = () => { try { return new Intl.DateTimeFormat('fa-IR', {dateStyle:'long'}).format(new Date()); } catch(e) { return ''; } };
const catById = id => VT_CATEGORIES.find(c => c.id === id) || VT_CATEGORIES[0];
const setting = k => (JSON.parse(localStorage.getItem('vt_settings') || 'null') || VT_SETTINGS)[k];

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
  saveUsers(u){ this.set('users', u); },
  session(){ return this.get('session', null); },
  login(s){ this.set('session', s); },
  logout(){ localStorage.removeItem('vt_session'); },
  settings(){ return Object.assign({}, VT_SETTINGS, this.get('settings', {})); },
  saveSettings(s){ this.set('settings', s); },
  unread(){ return this.messages().filter(m => !m.read).length + this.inquiries().filter(i => !i.read).length; },
};

/* ---------- توست و مودال ---------- */
function toast(msg, type){
  type = type || 'ok';
  const zone = $('#toast-zone');
  if (!zone) return;
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'err' ? ' err' : '');
  t.innerHTML = '<span class="m-dot" aria-hidden="true"></span><span>' + msg + '</span>';
  zone.appendChild(t);
  if (window.gsap) gsap.from(t, { y: 14, opacity: 0, duration: .35, ease: 'power2.out' });
  setTimeout(() => { if (window.gsap) gsap.to(t, { opacity: 0, y: -8, duration: .3, onComplete: () => t.remove() }); else t.remove(); }, 3400);
}
function openModal(html){
  const ov = $('#modal-overlay'), box = $('#modal-box');
  if (!ov || !box) return;
  box.innerHTML = html;
  ov.classList.add('open');
  window.lenis?.stop();
  $$('[data-close]', box).forEach(b => b.addEventListener('click', closeModal));
}
function closeModal(){
  $('#modal-overlay')?.classList.remove('open');
  window.lenis?.start();
}
document.addEventListener('click', e => { if (e.target && e.target.id === 'modal-overlay') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
function confirmModal(text, onOk){
  openModal(
    '<div class="modal-head"><h3>تأیید عملیات</h3><button class="icon-btn" data-close aria-label="بستن"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' +
    '<p class="m-text-2" style="margin-bottom:24px">' + text + '</p>' +
    '<div class="form-actions"><button class="m-btn-2" data-close><span class="m-btn-2__label">انصراف</span></button>' +
    '<button class="m-btn" id="cfm-ok"><span class="m-btn__label">تأیید و انجام</span></button></div>'
  );
  $('#cfm-ok').addEventListener('click', () => { closeModal(); onOk && onOk(); });
}

/* ---------- تم روز و شب ---------- */
(() => {
  const labels = () => $$('.theme-toggle .m-theme__label').forEach(l => { l.textContent = document.documentElement.getAttribute('data-theme') === 'night' ? 'تم روز' : 'تم شب'; });
  labels();
  $$('.theme-toggle').forEach(btn => btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('vt_theme', next); } catch (e) {}
    labels();
    toast(next === 'night' ? 'تم شب فعال شد.' : 'تم روز فعال شد.');
  }));
})();

/* ---------- ناوبری (section-script:site-nav قالب + لینک‌های چندصفحه‌ای) ---------- */
(() => {
  const nav = document.getElementById('site-nav');
  if (!nav) return;
  let last = scrollY, travel = 0;
  const update = () => {
    const y = scrollY, delta = y - last;
    last = y;
    nav.classList.toggle('is-solid', y > 40);
    if (delta && Math.sign(delta) !== Math.sign(travel)) travel = 0;
    travel += delta;
    if (y < 160 || travel < -16) nav.classList.remove('is-hidden');
    else if (travel > 16) nav.classList.add('is-hidden');
  };
  addEventListener('scroll', update, { passive: true });
  update();
  const button = nav.querySelector('.nav__menu');
  const menu = document.getElementById('menu');
  if (button && menu){
    const close = menu.querySelector('.nav__close');
    const setOpen = (open, returnFocus = true) => {
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open) { window.lenis?.stop(); close.focus(); }
      else { window.lenis?.start(); if (returnFocus) button.focus(); }
    };
    button.addEventListener('click', () => setOpen(menu.hidden));
    close.addEventListener('click', () => setOpen(false));
    menu.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false, false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !menu.hidden) setOpen(false); });
  }
  /* لینک فعال */
  const page = location.pathname.split('/').pop() || 'index.html';
  $$('#site-nav .nav__links a, #menu nav a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href.split('#')[0] === page) a.style.color = 'var(--color-5)';
  });
})();

/* ---------- ضرب‌آهنگ: توقف حلقه‌ها خارج از دید (section-script:tempo) ---------- */
(() => {
  const section = document.getElementById('tempo');
  if (!section) return;
  new IntersectionObserver(([entry]) => section.classList.toggle('is-idle', !entry.isIntersecting)).observe(section);
})();

/* ---------- شماره تلفن‌های پویا ---------- */
$$('[data-vt-phone]').forEach(el => { el.textContent = setting('phone'); el.setAttribute('href', 'tel:+' + setting('phoneRaw')); });
$$('[data-vt-address]').forEach(el => { el.textContent = setting('address'); });

/* ---------- فرم تماس (section-script:contact قالب + ذخیره در پنل) ---------- */
(() => {
  const form = document.querySelector('#contact .ct-form');
  if (!form) return;
  const status = form.querySelector('.ct-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const f = new FormData(form);
    const list = Store.messages();
    list.unshift({ id: uid(), name: f.get('name'), phone: f.get('phone') || '—', subject: f.get('subject') || 'پیام از فرم تماس', text: f.get('message'), date: faToday(), read: false });
    Store.saveMessages(list);
    status.hidden = false;
    form.reset();
    toast('پیام شما ثبت شد؛ در سریع‌ترین زمان تماس می‌گیریم.');
  });
})();

/* ---------- کارت‌های صفحه‌بندی ---------- */
window.vtCard = p => {
  const c = catById(p.cat);
  return '<article class="pcard" data-url="product.html?id=' + p.id + '" tabindex="0" role="link">' +
    '<figure class="pcard__media"><img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy" width="1200" height="675">' +
      (p.badge ? '<span class="pcard__flag">' + esc(p.badge) + '</span>' : '') +
      (!p.stock ? '<span class="pcard__flag pcard__flag--off">ناموجود</span>' : '') + '</figure>' +
    '<div class="pcard__body">' +
      '<p class="pcard__cat"><span class="m-dot"></span>' + c.title + '</p>' +
      '<h3 class="pcard__name">' + esc(p.name) + '</h3>' +
      '<p class="m-text-2 pcard__desc">' + esc(p.desc) + '</p>' +
      '<div class="pcard__foot"><span class="pcard__price num">' + fa(p.price) + ' <i>تومان</i></span>' +
      '<span class="pcard__stock ' + (p.stock ? 'ok">موجود در انبار' : 'off">استعلام سفارش') + '</span></div>' +
    '</div></article>';
};
window.vtPostCard = b =>
  '<article class="pcard pcard--post" data-url="post.html?id=' + b.id + '" tabindex="0" role="link">' +
    '<figure class="pcard__media"><img src="' + b.img + '" alt="' + esc(b.title) + '" loading="lazy" width="1200" height="675"></figure>' +
    '<div class="pcard__body">' +
      '<p class="pcard__cat"><span class="m-dot"></span>' + esc(b.cat) + ' · ' + b.date + '</p>' +
      '<h3 class="pcard__name">' + esc(b.title) + '</h3>' +
      '<p class="m-text-2 pcard__desc">' + esc(b.excerpt) + '</p>' +
      '<p class="m-text-7 pcard__more"><span>زمان مطالعه: ' + b.read + '</span><span style="color:var(--color-5)">ادامه مطلب ←</span></p>' +
    '</div></article>';
document.addEventListener('click', e => {
  const row = e.target.closest('[data-url]');
  if (row) location.href = row.dataset.url;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-url]')) location.href = e.target.dataset.url;
});

/* ---------- صفحه محصولات ---------- */
(() => {
  const grid = document.getElementById('prod-grid');
  if (!grid) return;
  const state = { cat: new URLSearchParams(location.search).get('cat') || 'all', q: '', sort: 'default' };
  const chipsWrap = $('#pt-chips');
  if (chipsWrap && !chipsWrap.children.length){
    chipsWrap.innerHTML = '<button class="pt-chip active" data-cat="all" type="button"><span class="m-dot"></span>همه قطعات</button>' +
      VT_CATEGORIES.map(c => '<button class="pt-chip" data-cat="' + c.id + '" type="button"><span class="m-dot"></span>' + c.title + '</button>').join('');
  }
  const chips = $$('#pt-chips .pt-chip');
  const sorters = { cheap: (a, b) => a.price - b.price, expensive: (a, b) => b.price - a.price };
  const draw = () => {
    let items = Store.products().filter(p =>
      (state.cat === 'all' || p.cat === state.cat) &&
      (!state.q || (p.name + ' ' + p.desc).includes(state.q)));
    if (sorters[state.sort]) items = items.slice().sort(sorters[state.sort]);
    grid.innerHTML = items.length ? items.map(window.vtCard).join('') :
      '<div class="prod-empty" style="grid-column:1/-1"><p class="m-text-5">قطعه‌ای یافت نشد</p><p class="m-text-2" style="margin-top:8px">عبارت دیگری جستجو کنید یا برای پیدا کردن قطعه در انبار نامحسوس تماس بگیرید.</p></div>';
    window.vtCardRise(grid, '.pcard');
  };
  chips.forEach(ch => {
    if (ch.dataset.cat === state.cat) { chips.forEach(x => x.classList.remove('active')); ch.classList.add('active'); }
    ch.addEventListener('click', () => {
      chips.forEach(x => x.classList.remove('active'));
      ch.classList.add('active');
      state.cat = ch.dataset.cat;
      history.replaceState(null, '', 'products.html' + (state.cat !== 'all' ? '?cat=' + state.cat : ''));
      draw();
    });
  });
  const q = $('#pt-q');
  q?.addEventListener('input', () => { state.q = q.value.trim(); draw(); });
  const sortSel = $('#pt-sort');
  sortSel?.addEventListener('change', () => { state.sort = sortSel.value; draw(); });
  draw();
})();

/* ---------- صفحه جزئیات محصول ---------- */
(() => {
  const root = document.getElementById('pd-root');
  if (!root) return;
  const id = new URLSearchParams(location.search).get('id') || 'p1';
  const p = Store.products().find(x => x.id === id);
  if (!p) { root.innerHTML = '<div class="prod-empty" style="padding:140px 0"><p class="m-text-3">محصول پیدا نشد</p><p class="m-text-2" style="margin:12px 0 24px">شاید آدرس اشتباه است یا محصول حذف شده.</p><a class="m-btn" href="products.html"><span class="m-btn__label">همه محصولات</span></a></div>'; return; }
  const c = catById(p.cat);
  const rel = Store.products().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 3);
  root.innerHTML =
    '<section class="page-hero" data-8b-section="pd-hero" style="padding-bottom:0">' +
      '<div class="wrap"><nav class="ph-crumbs" aria-label="مسیر"><a href="index.html">خانه</a><span class="sep">/</span><a href="products.html">محصولات</a><span class="sep">/</span><a href="products.html?cat=' + c.id + '">' + c.title + '</a><span class="sep">/</span><span>' + esc(p.name) + '</span></nav>' +
      '<p class="ph-meta">' + (p.badge ? '<span class="m-badge">' + esc(p.badge) + '</span>' : '') + '<span class="m-badge">' + c.title + '</span>' +
        (p.stock ? '<span class="m-badge" style="color:#15803d">موجود در انبار</span>' : '<span class="m-badge">ناموجود — استعلام سفارش</span>') + '</p>' +
      '<h1 class="m-text-3" data-8b-motion="brake">' + esc(p.name) + '</h1>' +
      '<p class="m-text ph-lead">' + esc(p.desc) + '</p></div>' +
    '</section>' +
    '<section class="wrap pd-wrap" data-8b-section="pd-main">' +
      '<figure class="pd-media-v2">' + '<img src="' + p.img + '" alt="' + esc(p.name) + '" width="1200" height="675"></figure>' +
      '<aside class="pd-side">' +
        '<div class="pd-pricecard">' +
          '<div class="pd-pricecard__top"><span class="pdp-label">قیمت مصرف‌کننده</span>' +
          (p.stock ? '<span class="m-badge" style="color:#15803d">موجود</span>' : '<span class="m-badge">استعلام سفارش</span>') + '</div>' +
          '<span class="pdp-value num">' + fa(p.price) + ' <small>تومان</small></span>' +
          '<div class="pd-actions-v2">' +
            '<button class="m-btn" id="pd-inq" type="button"><span class="m-btn__streak"><img src="' + p.img + '" alt=""></span><span class="m-btn__label">درخواست استعلام</span></button>' +
            '<a class="m-btn-2 num" href="tel:+' + setting('phoneRaw') + '"><span class="m-btn-2__streak"></span><span class="m-btn-2__label">تماس فوری</span></a>' +
          '</div>' +
        '</div>' +
        '<ul class="pd-why">' +
          '<li><span class="m-dot"></span>ضمانت تعویض تا ۱۲ ماه همراه سند فنی</li>' +
          '<li><span class="m-dot"></span>ارسال سراسری و پیک تهران همان‌روز</li>' +
          '<li><span class="m-dot"></span>مشاوره سازگاری پیش از خرید</li>' +
          '<li><span class="m-dot"></span>فاکتور رسمی و امکان برگشت</li>' +
        '</ul>' +
        '<dl class="pd-specs-v2">' + Object.entries(p.specs).map(([k, v]) => '<div class="spec-row"><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>' +
        '<div class="pd-brands"><span class="m-text-2">سازگار با:</span>' + p.brands.map(b => '<span class="m-badge">' + esc(b) + '</span>').join('') + '</div>' +
      '</aside>' +
    '</section>' +
    (rel.length ? '<section class="wrap" style="padding-bottom:var(--space-2)" data-8b-section="pd-rel"><h2 class="m-text-3" data-8b-motion="brake" style="margin-bottom:clamp(16px,2.4vw,28px)">قطعات مرتبط</h2><div class="pgrid">' + rel.map(window.vtCard).join('') + '</div></section>' : '') +
    '<section class="section-cta" data-8b-section="pd-cta"><div class="wrap ct-wrap">' +
      '<h2 data-8b-motion="brake">برای این قطعه یا قطعه مشابه، همین حالا استعلام بگیرید</h2>' +
      '<a class="cta-phone num" data-vt-phone href="#">—</a></div></section>';
  $$('[data-vt-phone]', root).forEach(el => { el.textContent = setting('phone'); el.setAttribute('href', 'tel:+' + setting('phoneRaw')); });
  $('#pd-inq').addEventListener('click', () => inquiryModal(p));
  if (rel.length) window.vtCardRise(root, '#pd-rel .pcard');
  window.motionReady.then(() => window.refreshScroll ? window.refreshScroll() : window.ScrollTrigger?.refresh());

  function inquiryModal(prod){
    openModal(
      '<div class="modal-head"><h3>درخواست استعلام قیمت</h3><button class="icon-btn" data-close aria-label="بستن"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' +
      '<p class="m-text-2" style="margin-bottom:20px">«' + esc(prod.name) + '» — پس از ثبت درخواست، کارشناسان ما در سریع‌ترین زمان تماس می‌گیرند.</p>' +
      '<form id="inq-form" class="form-grid">' +
        '<label class="m-field"><span class="m-field__label">نام و نام خانوادگی</span><input class="m-field__input" name="name" required></label>' +
        '<label class="m-field"><span class="m-field__label">شماره تماس</span><input class="m-field__input" name="phone" required inputmode="tel"></label>' +
        '<label class="m-field full"><span class="m-field__label">تعداد مورد نیاز</span><input class="m-field__input" name="qty" inputmode="numeric"></label>' +
        '<label class="m-field full"><span class="m-field__label">توضیحات (مدل کامیون و …)</span><textarea class="m-field__input" name="note" rows="3"></textarea></label>' +
        '<div class="form-actions full"><button class="m-btn" type="submit"><span class="m-btn__label">ثبت درخواست</span></button></div>' +
      '</form>');
    $('#inq-form').addEventListener('submit', e => {
      e.preventDefault();
      if (!e.target.reportValidity()) return;
      const f = new FormData(e.target);
      const list = Store.inquiries();
      list.unshift({ id: uid(), productId: prod.id, productName: prod.name, name: f.get('name'), phone: f.get('phone'), qty: f.get('qty') || '—', note: f.get('note') || '', date: faToday(), read: false });
      Store.saveInquiries(list);
      closeModal();
      toast('درخواست شما ثبت شد؛ همکاران ما تماس می‌گیرند.');
    });
  }
})();

/* ---------- وبلاگ و مقاله ---------- */
(() => {
  const wrap = document.getElementById('blog-content');
  if (!wrap) return;
  const state = { cat: 'all' };
  const chipsWrap = $('#po-chips');
  if (chipsWrap && !chipsWrap.children.length){
    const cats = Array.from(new Set(VT_POSTS.map(pp => pp.cat)));
    chipsWrap.innerHTML = '<button class="pt-chip active" data-cat="all" type="button"><span class="m-dot"></span>همه مقالات</button>' +
      cats.map(cc => '<button class="pt-chip" data-cat="' + esc(cc) + '" type="button"><span class="m-dot"></span>' + esc(cc) + '</button>').join('');
  }
  const chips = $$('#po-chips .pt-chip');
  const featured = b =>
    '<article class="pcard--featured" data-url="post.html?id=' + b.id + '" tabindex="0" role="link">' +
      '<figure class="pcard__media"><img src="' + b.img + '" alt="' + esc(b.title) + '" loading="lazy" width="1200" height="675"></figure>' +
      '<div class="pf-body"><span class="m-badge">مقاله شاخص — ' + esc(b.cat) + '</span>' +
      '<h2 class="pf-title">' + esc(b.title) + '</h2>' +
      '<p class="m-text-2">' + esc(b.excerpt) + '</p>' +
      '<p class="pf-meta m-text-7"><span>' + b.date + '</span><span>زمان مطالعه: ' + b.read + '</span><span style="color:var(--color-5)">خواندن مقاله ←</span></p></div>' +
    '</article>';
  const draw = () => {
    const items = VT_POSTS.filter(b => state.cat === 'all' || b.cat === state.cat);
    if (!items.length){ wrap.innerHTML = '<div class="prod-empty"><p class="m-text-5">مقاله‌ای در این موضوع نیست</p></div>'; return; }
    const rest = items.slice(1);
    wrap.innerHTML = featured(items[0]) +
      (rest.length ? '<div class="pgrid pgrid--blog">' + rest.map(window.vtPostCard).join('') + '</div>' : '');
    window.vtCardRise(wrap, '.pcard--featured, .pcard');
  };
  chips.forEach(ch => ch.addEventListener('click', () => {
    chips.forEach(x => x.classList.remove('active'));
    ch.classList.add('active');
    state.cat = ch.dataset.cat;
    draw();
  }));
  draw();
})();

(() => {
  const root = document.getElementById('post-root');
  if (!root) return;
  const id = new URLSearchParams(location.search).get('id') || 'b1';
  const b = VT_POSTS.find(x => x.id === id);
  if (!b) { root.innerHTML = '<div class="prod-empty" style="padding:140px 0"><p class="m-text-3">مقاله پیدا نشد</p></div>'; return; }
  const rel = VT_POSTS.filter(x => x.id !== b.id).slice(0, 3);
  root.innerHTML =
    '<section class="page-hero" data-8b-section="post-hero" style="padding-bottom:0">' +
      '<div class="wrap article" style="max-width:820px">' +
        '<nav class="ph-crumbs"><a href="index.html">خانه</a><span class="sep">/</span><a href="blog.html">وبلاگ</a><span class="sep">/</span><span>' + esc(b.cat) + '</span></nav>' +
        '<h1 class="m-text-3" data-8b-motion="brake">' + esc(b.title) + '</h1>' +
        '<p class="a-meta"><span class="m-badge">' + esc(b.cat) + '</span><span>' + b.date + '</span><span>زمان مطالعه: ' + b.read + '</span><span>بازرگانی وطنی</span></p>' +
      '</div>' +
    '</section>' +
    '<div class="article"><figure class="a-cover"><img src="' + b.img + '" alt="' + esc(b.title) + '" width="1200" height="600"></figure>' + b.content +
      '<div class="a-author">' +
        '<span class="vo-face"><img style="background:#262626" src="data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2064%2064%27%3E%3Crect%20width=%2764%27%20height=%2764%27%20fill=%27%233a3a3e%27/%3E%3Ctext%20x=%2732%27%20y=%2746%27%20font-family=%27Tahoma%27%20font-size=%2728%27%20text-anchor=%27middle%27%20fill=%27%23ff4d1a%27%3E%D9%88%3C/text%3E%3C/svg%3E" alt="لوگوی بازرگانی وطنی" width="56" height="56"></span>' +
        '<p><b>واحد محتوای بازرگانی وطنی</b><br>مطالب فنی این بخش با همکاری کارشناسان فروش و نصاب‌های همکار مجموعه نوشته می‌شود؛ برای سؤال تخصصی‌تر با ما تماس بگیرید.</p>' +
      '</div>' +
      '<div class="a-share">' +
        '<a class="m-btn-2" href="tel:+' + setting('phoneRaw') + '"><span class="m-btn-2__streak"></span><span class="m-btn-2__label">مشاوره تلفنی</span></a>' +
        '<a class="m-btn-2" href="https://wa.me/' + setting('whatsapp') + '" target="_blank" rel="noopener"><span class="m-btn-2__streak"></span><span class="m-btn-2__label">واتساپ</span></a>' +
        '<a class="m-btn-2" href="blog.html"><span class="m-btn-2__streak"></span><span class="m-btn-2__label">همه مقالات</span></a>' +
      '</div></div>' +
    '<section class="wrap" style="padding-bottom:var(--space-2)" data-8b-section="post-rel"><h2 class="m-text-3" data-8b-motion="brake" style="margin-bottom:clamp(16px,2.4vw,28px)">مطالب مرتبط</h2>' +
      '<div class="pgrid pgrid--blog">' + rel.map(window.vtPostCard).join('') + '</div></section>';
  window.vtCardRise(root, '.pcard');
  window.motionReady.then(() => window.refreshScroll ? window.refreshScroll() : window.ScrollTrigger?.refresh());
})();

/* ---------- ورود / ثبت‌نام ---------- */
(() => {
  const tabL = $('#tab-login'), tabR = $('#tab-reg');
  if (!tabL) return;
  const fL = $('#form-login'), fR = $('#form-reg');
  tabL.addEventListener('click', () => { tabL.classList.add('active'); tabR.classList.remove('active'); fL.hidden = false; fR.hidden = true; });
  tabR.addEventListener('click', () => { tabR.classList.add('active'); tabL.classList.remove('active'); fR.hidden = false; fL.hidden = true; });
  fL.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const u = String(f.get('user')).trim(), p = f.get('pass');
    if (u === 'admin' && p === 'vatani1404'){
      Store.login({ user: 'admin', name: 'مدیر سایت', role: 'admin' });
      toast('خوش آمدید مدیر گرامی.');
      location.href = 'admin.html';
      return;
    }
    const users = Store.users();
    if (users[u] && users[u].pass === p){
      Store.login({ user: u, name: users[u].name, role: 'user' });
      toast('خوش آمدید ' + users[u].name + '!');
      location.href = 'index.html';
      return;
    }
    toast('نام کاربری یا رمز عبور اشتباه است.', 'err');
  });
  fR.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const users = Store.users();
    const u = String(f.get('user')).trim();
    if (users[u]) { toast('این شماره قبلاً ثبت شده است؛ وارد شوید.', 'err'); return; }
    users[u] = { name: String(f.get('name')).trim(), pass: f.get('pass'), role: 'user', date: faToday() };
    Store.saveUsers(users);
    Store.login({ user: u, name: users[u].name, role: 'user' });
    toast('حساب شما ساخته شد؛ خوش آمدید!');
    location.href = 'index.html';
  });
})();

/* ---------- پنل مدیریت (admin.js) ---------- */


})();
