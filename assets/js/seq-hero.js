/* ============================================================
   هیرو سینمایی اسکرولی — موتور پخش ویدیوی فریم‌به‌فریم
   پورت از نسخه تک‌فایلی «از زمین تا مقصد شما»؛ سازگار با
   Lenis + ScrollTrigger سایت وطنی و prefers-reduced-motion.
   فریم‌ها در assets/js/frames.js با setFrames([...]) داده می‌شوند.
   ============================================================ */
(() => {
'use strict';
let FRM = null, started = false;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

window.setFrames = a => { FRM = a; maybe(); };

function ready(fn){ if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
function maybe(){ ready(() => { const root = document.getElementById('seq-hero'); if (root && FRM && !started) start(root); }); }

function start(root){
  started = true;
  const cv = document.getElementById('sq');
  if (!cv || !window.gsap || !window.ScrollTrigger || !cv.getContext){ fallback(root); return; }
  const N = FRM.length, cx = cv.getContext('2d'), ca = {};
  let cu = -1, tg = 0, sm = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const st = reduce;
  const ld0 = document.getElementById('sqld');

  function ld(i){ if (i < 0 || i >= N) return null; if (!ca[i]){ const g = new Image(); g.src = 'data:image/webp;base64,' + FRM[i]; ca[i] = g; } return ca[i]; }
  function ok(g){ return g && g.complete && g.naturalWidth; }
  function size(){ cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr); cu = -1; }
  function pick(i){ for (let k = 0; k < 40; k++){ if (ok(ca[i - k])) return ca[i - k]; if (ok(ca[i + k])) return ca[i + k]; } return null; }
  function draw(i){ const g = pick(i); if (!g) return; const cw = cv.width, ch = cv.height, s = Math.max(cw / g.naturalWidth, ch / g.naturalHeight), w = g.naturalWidth * s, h = g.naturalHeight * s; cx.drawImage(g, (cw - w) / 2, (ch - h) / 2, w, h); cu = i; }

  size();
  if (window.ResizeObserver) new ResizeObserver(() => { size(); if (st) draw(N - 1); }).observe(cv);

  /* کاهش حرکت: فقط فریم پایانی به‌صورت ثابت */
  if (st){
    root.classList.add('rm');
    const l = ld(N - 1);
    const fin = () => { draw(N - 1); if (ld0) ld0.remove(); };
    if (ok(l)) fin(); else if (l) l.onload = fin; else fin();
    return;
  }

  for (let j = 0; j < 24; j++) ld(j);

  function tick(){
    if (!cv.isConnected){ gsap.ticker.remove(tick); return; }
    sm += (tg - sm) * .18;
    if (Math.abs(tg - sm) < .05) sm = tg;
    const i = Math.round(sm);
    for (let k = -6; k <= 26; k++) ld(i + k);
    Object.keys(ca).forEach(q => { if (q < i - 40 || q > i + 60) delete ca[q]; });
    if (i !== cu) draw(i);
  }
  /* حذف برچسب بارگذاری بعد از آماده شدن فریم اول */
  const stopLd = setInterval(() => { const el = document.getElementById('sqld'); if (!el || el !== ld0){ clearInterval(stopLd); return; } if (ok(ca[0])){ ld0.remove(); clearInterval(stopLd); window.refreshScroll && window.refreshScroll(); } }, 400);

  gsap.ticker.add(tick);
  const nav = document.getElementById('site-nav');
  const upd = s => {
    tg = s.progress * (N - 1);
    /* ناوبری فقط در چند پیکسل ابتدایی (که بوم تیره زیر آن است) روشن می‌شود */
    if (nav) nav.classList.toggle('nav-on-dark', window.scrollY < 40);
  };
  const trig = ScrollTrigger.create({ trigger: '#seq-hero', start: 'top top', end: 'bottom bottom', onUpdate: upd });
  upd(trig);
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#seq-hero', start: 'top top', end: 'bottom bottom', scrub: .5 } })
    .to('#seq-hero .sqh', { opacity: 0, duration: .6 }, 0)
    .to('#seq-hero .s1', { opacity: 0, y: -40, duration: .8 }, 1.6)
    .fromTo('#seq-hero .s2', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .8 }, 2.4)
    .to('#seq-hero .s2', { opacity: 0, y: -40, duration: .8 }, 4.4)
    .fromTo('#seq-hero .s3', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .8 }, 5.2)
    .to('#seq-hero .s3', { opacity: 0, y: -40, duration: .8 }, 7.2)
    .fromTo('#seq-hero .s4', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .8 }, 8.2)
    .to('#seq-hero .sqb i', { scaleX: 1, duration: 10 }, 0);
}

function fallback(root){
  root.classList.add('rm');
  const ld0 = document.getElementById('sqld');
  if (ld0) ld0.remove();
}

maybe();
})();
