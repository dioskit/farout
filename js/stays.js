/* Travel & Stays: detail slide-over drawers (native <dialog>)
   Open:  any [data-stay-open="<dialog id>"] (card, button), or the URL hash #<dialog id>
   Close: [data-stay-close], Esc, or a click on the backdrop */
{
  const drawers = [...document.querySelectorAll('dialog.drawer')];
  if (drawers.length) {
    let opener = null;

    const open = (id, from) => {
      const d = document.getElementById(id);
      if (!d || d.open) return;
      opener = from || null;
      d.showModal();
      document.body.classList.add('is-locked');
      d.querySelector('.drawer__scroll').scrollTop = 0;
      FarOut.initCarousels?.(d);
      history.replaceState(null, '', '#' + id);
    };

    const close = d => {
      if (!d.open || d.classList.contains('is-closing')) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const done = () => { d.classList.remove('is-closing'); d.close(); };
      if (reduce) return done();
      d.classList.add('is-closing');
      d.addEventListener('animationend', done, { once: true });
    };

    drawers.forEach(d => {
      d.addEventListener('close', () => {
        document.body.classList.remove('is-locked');
        if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search);
        opener?.focus();
      });
      // Esc: animate out instead of the instant native close
      d.addEventListener('cancel', e => { e.preventDefault(); close(d); });
      // Backdrop click (the click lands on the dialog element itself)
      d.addEventListener('click', e => { if (e.target === d) close(d); });
      d.querySelectorAll('[data-stay-close]').forEach(b => b.addEventListener('click', () => close(d)));

      // Section pills inside the drawer: scroll + highlight current section
      const scroller = d.querySelector('.drawer__scroll');
      const pills = [...d.querySelectorAll('.drawer__tabs a')];
      pills.forEach(a => a.addEventListener('click', e => {
        e.preventDefault();
        d.querySelector(a.hash).scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
      const spy = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) pills.forEach(p => p.classList.toggle('is-on', p.hash === '#' + en.target.id));
      }), { root: scroller, rootMargin: '-20% 0px -70% 0px' });
      d.querySelectorAll('.dsec').forEach(s => spy.observe(s));
    });

    // Openers: the card's CTA button (keyboard + screen readers)...
    document.querySelectorAll('[data-stay-open]').forEach(btn => {
      btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); open(btn.dataset.stayOpen, btn); });
    });
    // ...and, for pointer users, anywhere on the card except its own controls
    document.querySelectorAll('[data-stay-card]').forEach(card => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', e => {
        if (e.target.closest('button, a')) return;
        open(card.dataset.stayCard, card.querySelector('[data-stay-open]'));
      });
    });

    // Inside a drawer: links that also close it (e.g. "Get first access" → #join)
    document.querySelectorAll('dialog.drawer a[data-stay-close][href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const d = a.closest('dialog');
        opener = null;
        d.addEventListener('close', () => document.querySelector(a.hash)?.scrollIntoView({ behavior: 'smooth' }), { once: true });
      });
    });

    // "Compare" buttons: swap one drawer for the other
    document.querySelectorAll('[data-stay-swap]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = btn.closest('dialog');
        const keep = opener;
        d.addEventListener('close', () => { open(btn.dataset.staySwap, keep); }, { once: true });
        close(d);
      });
    });

    // Deep links: travel.html#stay-simla-house
    const fromHash = () => { const id = location.hash.slice(1); if (drawers.some(d => d.id === id)) open(id); };
    addEventListener('hashchange', fromHash);
    fromHash();
  }
}
