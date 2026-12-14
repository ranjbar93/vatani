/* ============================================================
   موتور حرکت — نسخه حفظ‌شده از قالب 8B (GSAP + ScrollTrigger + SplitText + Lenis)
   اسکریپت‌های motion-queue / page-init / motion عیناً از قالب؛
   صحنه‌ها با گارد صفحه و تنها با حداقلِ سازگاری RTL (جهت حرکت).
   ============================================================ */

/* ---- motion-queue (قالب اصلی، بدون تغییر) ---- */
(() => {
  'use strict';
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const parsed = document.readyState === 'loading' ? new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true })) : Promise.resolve();
  const ready = () => Promise.all([fonts, parsed]).then(() => firsts);
  const nextTask = () => window.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve));
  const refresh = () => {
    if (typeof window.refreshScroll === 'function') return window.refreshScroll();
    window.ScrollTrigger?.sort(); window.ScrollTrigger?.refresh();
  };
  const run = (setup, name) => {
    for (const trigger of window.ScrollTrigger?.getAll() || []) if (!trigger.end && window.ScrollTrigger.getAll().includes(trigger)) trigger.refresh(0, 1);
    const context = window.gsap.context(() => {});
    const log = new MutationObserver(() => {});
    log.observe(document.documentElement, { attributes: true, attributeOldValue: true, subtree: true });
    let failure = null, records;
    try { context.add(() => { try { setup(); } catch (error) { failure = error; } }); }
    finally { records = log.takeRecords(); log.disconnect(); }
    if (!failure) return true;
    try { context.revert(); } catch (error) { console.error(name, 'revert failed', error); }
    for (const { target, attributeName, oldValue } of records.reverse()) {
      const now = target.getAttribute(attributeName);
      if (oldValue == null) { if (now != null) target.removeAttribute(attributeName); }
      else if (now !== oldValue) target.setAttribute(attributeName, oldValue);
    }
    console.error(name, failure);
    return false;
  };
  let firsts = Promise.resolve(), tail = null, pending = 0, lazy = null, building = 0, firstCount = 0;
  window.motionReady = ready();
  parsed.then(() => { if (firstCount && !tail) firsts.then(refresh); });
  window.queueMotion = (setup, { first = false, near, id } = {}) => {
    if (!window.gsap || typeof setup !== 'function') return;
    const name = id || document.currentScript?.getAttribute('data-8b-part') || 'motion';
    if (near instanceof Element && window.IntersectionObserver) {
      const watch = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        watch.disconnect();
        building++;
        lazy = (lazy || ready()).then(nextTask).then(() => run(setup, name)).finally(() => { if (!--building) refresh(); });
      }, { rootMargin: '100% 0px' });
      watch.observe(near);
      return;
    }
    if (first) { firstCount++; firsts = firsts.then(() => fonts).then(() => { if (!run(setup, name)) refresh(); }); }
    else {
      pending++;
      tail = (tail || ready()).then(nextTask).then(() => run(setup, name))
        .finally(() => { if (!--pending) refresh(); });
    }
    window.motionReady = Promise.all([firsts, tail]);
  };
})();

/* ---- page-init (قالب اصلی، بدون تغییر) ---- */
gsap.registerPlugin(ScrollTrigger, SplitText);
function navHeight() { const nav = document.querySelector('#site-nav .nav__bar'); return nav ? nav.offsetHeight : 0; }
function refreshScroll() {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const lenis = window.lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: { offset: -navHeight() } });
  const tick = time => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33); lenis.destroy(); window.lenis = null; };
});

/* ---- effects + اتصال خودکار data-8b-motion (قالب اصلی، بدون تغییر) ---- */
const effects = {
  brake(element, vars = {}) {
    return gsap.timeline(vars).from(element, { xPercent: 24, skewX: -16, scaleX: 1.2, transformOrigin: '0% 50%', duration: 1.05, ease: 'expo.out' });
  },
  streak(element, vars = {}) {
    return gsap.timeline(vars).from(element, { scaleX: 4.5, xPercent: -160, transformOrigin: '100% 50%', duration: 0.9, ease: 'power4.out' });
  },
  drift(element, vars = {}) {
    return gsap.timeline(vars).fromTo(element, { xPercent: 5 }, { xPercent: -5, duration: 1, ease: 'none' });
  }
};
const bindings = {
  brake: { start: 'top 88%', once: true },
  streak: { start: 'top 92%', once: true },
  drift: { start: 'top bottom', end: 'bottom top', scrub: true, frame: true }
};
document.querySelectorAll('[data-8b-section]').forEach(section => {
  Object.keys(effects).forEach(name => {
    const elements = section.querySelectorAll(`[data-8b-motion~="${name}"]`);
    if (!elements.length) return;
    const id = `effect:${name}:${section.id}`;
    const binding = bindings[name];
    queueMotion(() => gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      elements.forEach((element, index) => {
        ScrollTrigger.create({
          id: `${id}:${index}`, trigger: binding.frame ? element.parentElement : element, start: binding.start, end: binding.end,
          once: binding.once, scrub: binding.scrub,
          animation: effects[name](element, binding.scrub ? {} : { paused: true })
        });
      });
    }), { first: section.getBoundingClientRect().top < innerHeight, id });
  });
});

/* ---- scene:practice-deal (قالب اصلی + گارد) ---- */
queueMotion(() => {
  const section = document.getElementById('practice');
  if (!section) return;
  gsap.matchMedia().add({
    wide: '(prefers-reduced-motion: no-preference) and (min-width: 1025px)',
    narrow: '(prefers-reduced-motion: no-preference) and (max-width: 1024.98px)'
  }, context => {
    const cards = gsap.utils.toArray(section.querySelectorAll('.pr-card'));
    if (context.conditions.wide) {
      const tilt = [-5, 4, -3, 6];
      const pile = (card, i) => ({ x: cards[0].offsetLeft - card.offsetLeft + i * 12, y: cards[0].offsetTop - card.offsetTop + i * 10, rotation: tilt[i] });
      gsap.set(cards, { zIndex: i => cards.length - i });
      cards.forEach((card, i) => gsap.set(card, pile(card, i)));
      const timeline = gsap.timeline({ scrollTrigger: { id: 'practice-deal', trigger: section, start: 'top 82%', end: 'center 52%', scrub: 0.6, invalidateOnRefresh: true } });
      cards.forEach((card, i) => {
        timeline
          .set(card, { x: () => pile(card, i).x, y: () => pile(card, i).y, rotation: tilt[i] }, 0)
          .to(card, { x: 0, y: 0, rotation: 0, ease: 'power3.out', duration: 0.6 }, 0.14 * i + 0.001);
        const dot = card.querySelector('.m-dot');
        if (dot) timeline.add(effects.streak(dot), 0.14 * i + 0.3);
      });
    } else {
      cards.forEach((card, i) => {
        const row = card.parentElement;
        const deal = gsap.timeline({ scrollTrigger: { id: `practice-deal:card-${i}`, trigger: row, start: () => `top+=${card.offsetTop} 100%`, end: () => `top+=${card.offsetTop} 50%`, scrub: 0.5 } })
          .from(card, { x: () => (i % 2 ? 1 : -1) * innerWidth * 0.6, rotation: i % 2 ? 8 : -8, ease: 'power3.out', duration: 1 }, 0);
        const dot = card.querySelector('.m-dot');
        if (dot) deal.add(effects.streak(dot), 0.45);
      });
    }
  });
});

/* ---- scene:work-index (قالب اصلی + گارد) — عنوان با همان متغیر --wdth انیمیت می‌شود ---- */
queueMotion(() => {
  const section = document.getElementById('work');
  if (!section) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const pill = 'inset(36% 33% 36% 33% round 999px)';
    const open = 'inset(0% 0% 0% 0% round 18px)';
    section.querySelectorAll('.wk-row').forEach((row, i) => {
      const title = row.querySelector('.wk-title');
      const shot = row.querySelector('.wk-shot');
      const image = shot.querySelector('img');
      gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { id: `work-index:row-${i}`, trigger: row, start: 'top 95%', end: 'bottom 5%', scrub: 0.5 } })
        .fromTo(title, { '--wdth': 75 }, { '--wdth': 150, duration: 0.4 }, 0)
        .fromTo(shot, { clipPath: pill }, { clipPath: open, duration: 0.4 }, 0)
        .fromTo(image, { scale: 1.35 }, { scale: 1, duration: 0.4 }, 0)
        .to(title, { '--wdth': 75, duration: 0.4 }, 0.6)
        .to(shot, { clipPath: pill, duration: 0.4 }, 0.6)
        .to(image, { scale: 1.35, duration: 0.4 }, 0.6);
    });
  });
});

/* ---- scene:method-timeline (قالب اصلی + گارد + جهت‌دهی RTL) ---- */
queueMotion(() => {
  const section = document.getElementById('method');
  if (!section) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const track = section.querySelector('.mt-track');
    const steps = gsap.utils.toArray(track.querySelectorAll('.mt-step'));
    section.setAttribute('data-timeline', '');
    const rtl = getComputedStyle(track).direction === 'rtl';
    const dir = rtl ? -1 : 1; /* در RTL گام‌ها از راست به چپ چیده می‌شوند و ریل باید به راست بلغزد */
    let centres = [], run = 0, live = -1;
    const measure = () => {
      centres = steps.map(step => step.offsetLeft + step.offsetWidth / 2);
      run = Math.abs(centres[centres.length - 1] - centres[0]);
      section.style.setProperty('--mt-run', `${run}px`);
    };
    const setLive = progress => {
      const x = centres[0] + dir * progress * run;
      let best = 0;
      centres.forEach((c, i) => { if (Math.abs(c - x) < Math.abs(centres[best] - x)) best = i; });
      if (best === live) return;
      live = best;
      steps.forEach((step, i) => step.classList.toggle('is-live', i === best));
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
    gsap.to(track, {
      x: () => -dir * run, ease: 'none',
      scrollTrigger: { id: 'method-timeline', trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true, onUpdate: self => setLive(self.progress) }
    });
    setLive(0);
    return () => {
      ScrollTrigger.removeEventListener('refreshInit', measure);
      steps.forEach(step => step.classList.remove('is-live'));
      section.removeAttribute('data-timeline');
      section.style.removeProperty('--mt-run');
    };
  });
});

/* ---- scene:studio-register (قالب اصلی + گارد) ---- */
queueMotion(() => {
  const section = document.getElementById('studio');
  if (!section) return;
  gsap.matchMedia().add({
    desk: '(prefers-reduced-motion: no-preference) and (min-width: 768px)',
    phone: '(prefers-reduced-motion: no-preference) and (max-width: 767.98px)'
  }, context => {
    const room = section.querySelector('.st-room');
    const image = room.querySelector('.st-room__img');
    const people = section.querySelectorAll('.st-person');
    const shifts = context.conditions.desk ? [-150, 90, -70, 170] : [-70, 45, -35, 85];
    const ground = document.createElement('div');
    ground.className = 'st-ground';
    ground.setAttribute('aria-hidden', 'true');
    room.appendChild(ground);
    const columns = shifts.map((shift, i) => {
      const column = document.createElement('div');
      column.className = 'st-col';
      column.setAttribute('aria-hidden', 'true');
      column.style.clipPath = `inset(0% ${(100 - (i + 1) * 25).toFixed(2)}% 0% ${(i * 25).toFixed(2)}%)`;
      const clone = image.cloneNode(false);
      clone.className = 'st-col__img';
      clone.alt = '';
      column.appendChild(clone);
      room.appendChild(column);
      return column;
    });
    const timeline = gsap.timeline({ scrollTrigger: { id: 'studio-register', trigger: room, start: 'top 92%', end: 'center 50%', scrub: 0.6 } });
    columns.forEach((column, i) => timeline.from(column, { y: shifts[i], ease: 'power3.out', duration: 1 }, i * 0.06));
    timeline.from(people, { y: i => [90, 150, 70, 130][i % 4], ease: 'power2.out', duration: 1, stagger: 0.06 }, 0.15);
    return () => { columns.forEach(column => column.remove()); ground.remove(); };
  });
});

/* ---- scene:engage-pace (قالب اصلی + گارد + جهت‌دهی RTL) ---- */
queueMotion(() => {
  const section = document.getElementById('engage');
  if (!section) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const rtl = getComputedStyle(section).direction === 'rtl';
    const runners = gsap.utils.toArray(section.querySelectorAll('.en-plan')).map(plan => {
      const line = plan.querySelector('.en-line');
      const runner = plan.querySelector('.en-runner');
      return { line, runner, pace: plan.dataset.pace, setX: gsap.quickSetter(runner, 'x', 'px') };
    });
    const place = progress => runners.forEach(r => {
      const travel = r.line.clientWidth - r.runner.offsetWidth;
      let f = progress;
      if (r.pace === 'sprint') f = Math.min(1, progress / 0.35);
      if (r.pace === 'laps') { const lap = progress * 3; f = lap >= 3 ? 1 : lap - Math.floor(lap); }
      r.setX(rtl ? -f * travel : -(1 - f) * travel); /* RTL: دونده از خط راست به چپ می‌دود */
    });
    ScrollTrigger.create({
      id: 'engage-pace', trigger: section.querySelector('.en-plans'), start: 'top 85%', end: 'bottom 55%',
      onUpdate: self => place(self.progress), onRefresh: self => place(self.progress)
    });
    return () => runners.forEach(r => gsap.set(r.runner, { clearProps: 'transform' }));
  });
});

/* ---- scene:contact-streak (قالب اصلی + گارد + مبدأ RTL) ---- */
queueMotion(() => {
  const section = document.getElementById('contact');
  if (!section) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const band = section.querySelector('.ct-band');
    const titleText = section.querySelector('.ct-title__text');
    if (!band || !titleText) return;
    const rtl = getComputedStyle(section).direction === 'rtl';
    const words = SplitText.create(titleText, { type: 'words', wordsClass: 'ct-w' });
    gsap.timeline({ scrollTrigger: { id: 'contact-streak', trigger: section, start: 'top 82%', end: 'top 18%', scrub: 0.6 } })
      .from(band, { scaleX: 0.05, transformOrigin: rtl ? '100% 50%' : '0% 50%', ease: 'power2.inOut', duration: 1 }, 0)
      .from(words.words, { x: () => innerWidth * 0.5, skewX: -18, scaleX: 1.3, transformOrigin: rtl ? '100% 50%' : '0% 50%', ease: 'power3.out', duration: 0.6, stagger: 0.08 }, 0.12);
    return () => words.revert();
  });
});

/* ---- صحنه صفحات داخلی: ردیف‌های سبک work-index (محصولات/وبلاگ) ---- */
window.vtWorkRows = (sectionId, rowSel) => {
  const section = document.getElementById(sectionId);
  if (!section || !window.gsap) return;
  queueMotion(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const pill = 'inset(36% 33% 36% 33% round 999px)';
      const open = 'inset(0% 0% 0% 0% round 18px)';
      section.querySelectorAll(rowSel).forEach((row, i) => {
        const title = row.querySelector('.pr-title, .po-title');
        const shot = row.querySelector('.pr-shot, .po-shot');
        if (!title || !shot) return;
        const image = shot.querySelector('img');
        gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { id: `${sectionId}:row-${i}`, trigger: row, start: 'top 95%', end: 'bottom 5%', scrub: 0.5 } })
          .fromTo(title, { '--wdth': 90 }, { '--wdth': 150, duration: 0.4 }, 0)
          .fromTo(shot, { clipPath: pill }, { clipPath: open, duration: 0.4 }, 0)
          .fromTo(image, { scale: 1.35 }, { scale: 1, duration: 0.4 }, 0)
          .to(title, { '--wdth': 90, duration: 0.4 }, 0.6)
          .to(shot, { clipPath: pill, duration: 0.4 }, 0.6)
          .to(image, { scale: 1.35, duration: 0.4 }, 0.6);
      });
    });
  }, { id: `rows:${sectionId}` });
};

/* ---- صحنه صفحات داخلی: بالاآمدن پلکانی کارت‌ها (ScrollTrigger.batch) ---- */
window.vtCardRise = (container, sel) => {
  if (!window.gsap || !window.ScrollTrigger) return;
  const box = container || document;
  const items = box.querySelectorAll(sel);
  if (!items.length) return;
  const dead = ScrollTrigger.getAll().filter(t => t.trigger && box.contains(t.trigger));
  dead.forEach(t => t.kill());
  queueMotion(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(items, { y: 34, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: 'top 92%', once: true,
        onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, duration: .7, stagger: .08, ease: 'power3.out', overwrite: true })
      });
    });
  }, { id: 'card-rise:' + (sel || '').slice(0, 12) });
};
