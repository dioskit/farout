/* Carousels: native horizontal scroller + Prev/Next buttons, arrow keys, dots.
   Markup: [data-carousel] > [data-track] > slides, optional [data-prev] [data-next] [data-dots] */
window.FarOut = window.FarOut || {};
{
  const init = root => {
    if (root.dataset.ready) return;
    root.dataset.ready = '1';
    const track = root.querySelector('[data-track]');
    const slides = [...track.children];
    const prev = root.querySelector('[data-prev]');
    const next = root.querySelector('[data-next]');
    const dotsBox = root.querySelector('[data-dots]');
    const label = root.dataset.label || 'Slide';

    const step = () => (slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth);
    const go = dir => track.scrollBy({ left: dir * step(), behavior: 'smooth' });

    let dots = [];
    if (dotsBox) {
      dotsBox.innerHTML = slides.map((_, i) => `<button type="button" aria-label="${label} ${i + 1} of ${slides.length}"></button>`).join('');
      dots = [...dotsBox.children];
      dots.forEach((d, i) => d.addEventListener('click', () => track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' })));
    }

    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
      if (dots.length) {
        const i = Math.round(track.scrollLeft / step());
        dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
      }
    };

    prev?.addEventListener('click', e => { e.stopPropagation(); go(-1); });
    next?.addEventListener('click', e => { e.stopPropagation(); go(1); });
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    const ro = new ResizeObserver(update);
    ro.observe(track);
    update();
  };

  FarOut.initCarousels = (scope = document) => scope.querySelectorAll('[data-carousel]').forEach(init);
  FarOut.initCarousels();
}
