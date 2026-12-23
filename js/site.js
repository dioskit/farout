/* FAR OUT 2027: shared interactions for every page (no dependencies).
   Each block checks that its elements exist, so pages can include only what they need. */
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Nav: solid after hero, hide on scroll down ---------- */
  const nav = $('#nav');
  let lastY = scrollY;
  const onNav = () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 40);
    nav.classList.toggle('is-hidden', y > 400 && y > lastY && !menu.classList.contains('is-open'));
    lastY = y;
  };

  /* Active link */
  const links = $$('.nav__links a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { if (a.pathname !== location.pathname || !a.hash) return; const s = $(a.hash); if (s) secObs.observe(s); });

  /* ---------- Mobile menu ---------- */
  const burger = $('.nav__burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); document.body.style.overflow = 'hidden'; }
    else { menu.classList.remove('is-open'); document.body.style.overflow = ''; setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 600); }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });

  /* ---------- Countdown to doors (26 Feb 2027, 12:00 IST) ---------- */
  const doors = new Date('2027-02-26T12:00:00+05:30').getTime();
  const cd = Object.fromEntries($$('[data-cd]').map(el => [el.dataset.cd, el]));
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    let t = Math.max(0, doors - Date.now()) / 1000;
    const d = Math.floor(t / 86400); t -= d * 86400;
    const h = Math.floor(t / 3600); t -= h * 3600;
    const m = Math.floor(t / 60); const s = Math.floor(t - m * 60);
    cd.d.textContent = d; cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s);
  };
  if (cd.d) { tick(); setInterval(tick, 1000); }

  /* ---------- Reveal on scroll (with sibling stagger) ---------- */
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); revObs.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.reveal').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.setProperty('--d', (Math.min(sibs.indexOf(el), 8) * 0.07) + 's');
    revObs.observe(el);
  });

  /* ---------- Count-up figures ---------- */
  const cntObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count; cntObs.unobserve(el);
    if (reduce) return;
    const t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = 0; requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cntObs.observe(el));

  /* ---------- Manifesto: word-by-word scrub ---------- */
  const scrub = $('[data-scrub]');
  if (scrub) scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const words = scrub ? $$('.w', scrub) : [];
  const onScrub = () => {
    if (!scrub) return;
    const r = scrub.getBoundingClientRect();
    const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  /* ---------- Stages: hover / focus to swap image & numeral ---------- */
  const stages = $$('.stage'), stageImgs = $$('[data-stage-img]'), num = $('[data-stage-num]');
  let cur = 0;
  const setStage = i => {
    if (i === cur || !num) return; cur = i;
    stages.forEach((s, k) => s.classList.toggle('is-on', k === i));
    stageImgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
    num.classList.add('flip');
    setTimeout(() => { num.textContent = i + 1; num.style.color = getComputedStyle(stages[i]).getPropertyValue('--accent'); num.classList.remove('flip'); }, 220);
  };
  stages.forEach((s, i) => ['mouseenter', 'focus', 'click'].forEach(ev => s.addEventListener(ev, () => setStage(i))));

  /* ---------- Follow the sound: sun travels the arc ---------- */
  const flow = $('[data-flow]'), sun = $('[data-sun]'), arc = $('#arc'), sky = $('.flow__sky'), steps = $$('[data-step]');
  const arcLen = arc ? arc.getTotalLength() : 0;
  const onFlow = () => {
    if (!flow || innerWidth <= 640) return;
    const r = flow.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const pt = arc.getPointAtLength(p * arcLen);
    const sw = sky.clientWidth / 1000, sh = sky.clientHeight / 300;
    sun.style.left = pt.x * sw + 'px'; sun.style.top = pt.y * sh + 'px';
    // sunset tint: sun warms then dims as it sets
    sun.style.opacity = p > .82 ? Math.max(.15, 1 - (p - .82) * 4.5) : 1;
    steps.forEach((s, i) => s.classList.toggle('on', p >= i / steps.length - .02));
  };

  /* ---------- Day tabs (ARIA tabs pattern) ---------- */
  const tabs = $$('[role="tab"]');
  const select = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i }[e.key];
      if (k === undefined) return;
      e.preventDefault(); const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); select(n);
    });
  });

  /* ---------- Gallery: drag to scroll with inertia ---------- */
  const strip = $('[data-strip]');
  if (strip) {
  let down = false, sx = 0, sl = 0, v = 0, lx = 0, moved = 0;
  strip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = lx = e.clientX; sl = strip.scrollLeft; v = 0; strip.setPointerCapture(e.pointerId); });
  strip.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.abs(dx); if (moved > 4) strip.classList.add('is-drag'); v = e.clientX - lx; lx = e.clientX; strip.scrollLeft = sl - dx; });
  const end = () => {
    if (!down) return; down = false;
    const glide = () => { if (Math.abs(v) < .5) { strip.classList.remove('is-drag'); return; } strip.scrollLeft -= v; v *= .93; requestAnimationFrame(glide); };
    reduce ? strip.classList.remove('is-drag') : glide();
  };
  strip.addEventListener('pointerup', end); strip.addEventListener('pointercancel', end);
  }

  /* ---------- Marquee: base drift + scroll velocity ---------- */
  const marquees = $$('.marquee__track').map(el => ({ el, x: 0, w: 0 }));
  const measure = () => marquees.forEach(m => m.w = m.el.firstElementChild.offsetWidth);
  measure(); addEventListener('resize', measure);
  let boost = 0, prevY = scrollY;

  /* ---------- Parallax ---------- */
  const heroMedia = $('[data-parallax]');
  const splitImgs = $$('.split__media:not(.split__media--duo) img');

  /* ---------- Main loop ---------- */
  const frame = () => {
    const y = scrollY, dy = y - prevY; prevY = y;
    boost += (Math.min(30, Math.abs(dy)) - boost) * .1;
    if (!reduce) {
      marquees.forEach((m, i) => {
        if (!m.w) return;
        m.x -= (0.6 + boost * .25) * (i % 2 ? -1 : 1);
        if (m.x <= -m.w) m.x += m.w; if (m.x > 0) m.x -= m.w;
        m.el.style.transform = `translate3d(${m.x}px,0,0)`;
      });
      if (heroMedia && y < innerHeight) heroMedia.style.transform = `translate3d(${px * -14}px, ${y * .25 + py * -10}px, 0)`;
      splitImgs.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = `translate3d(0, ${-8 + p * -8}%, 0)`;
      });
    }
    requestAnimationFrame(frame);
  };
  let px = 0, py = 0;
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });

  const onScroll = () => { onNav(); onScrub(); onFlow(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onFlow);
  onScroll(); requestAnimationFrame(frame);

  /* ---------- Waitlist form ---------- */
  const form = $('#form');
  if (form) {
  const fName = $('#f-name'), fEmail = $('#f-email');
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const mark = (input, bad) => { input.closest('.field').classList.toggle('is-bad', bad); input.setAttribute('aria-invalid', bad); };
  fName.addEventListener('blur', () => fName.value && mark(fName, !fName.value.trim()));
  fEmail.addEventListener('blur', () => fEmail.value && mark(fEmail, !emailOk(fEmail.value)));
  [fName, fEmail].forEach(i => i.addEventListener('input', () => i.closest('.field').classList.contains('is-bad') && mark(i, i === fEmail ? !emailOk(i.value) : !i.value.trim())));

  // Prototype: stores locally. Replace with a real endpoint (Mailchimp, ConvertKit, Sheets…).
  const submitWaitlist = async data => {
    try {
      const list = JSON.parse(localStorage.getItem('farout-waitlist') || '[]');
      list.push({ ...data, at: new Date().toISOString() });
      localStorage.setItem('farout-waitlist', JSON.stringify(list));
    } catch (_) { /* storage unavailable: prototype still shows success */ }
    await new Promise(r => setTimeout(r, 600));
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const badName = !fName.value.trim(), badEmail = !emailOk(fEmail.value);
    mark(fName, badName); mark(fEmail, badEmail);
    if (badName || badEmail) { (badName ? fName : fEmail).focus(); return; }
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.firstChild.textContent = 'Adding you… ';
    await submitWaitlist({
      name: fName.value.trim(), email: fEmail.value.trim(), from: $('#f-from').value,
      interests: $$('input[name=interest]:checked', form).map(i => i.value)
    });
    $('.form__body', form).hidden = true;
    const done = $('.form__done', form);
    $('[data-name]', done).textContent = ', ' + fName.value.trim().split(' ')[0];
    done.hidden = false; done.focus();
    if (!reduce) for (let i = 0; i < 14; i++) {
      const s = document.createElement('span'); s.className = 'spark'; s.textContent = '✺';
      const a = (i / 14) * Math.PI * 2, d = 90 + Math.random() * 80;
      s.style.cssText = `left:50%;top:90px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;color:${['#E15F52', '#F6D55C', '#14121E'][i % 3]}`;
      form.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  });
  }
})();
