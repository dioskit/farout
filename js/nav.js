/* Top bar + full-screen overlay menu */
{
  const bar = document.querySelector('.bar');
  const menu = document.getElementById('menu');
  const openBtn = document.querySelector('[data-menu-open]');

  // Hide bar while scrolling down, bring it back on scroll up
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    bar.classList.toggle('is-hidden', y > 240 && y > lastY + 4);
    if (y < lastY - 4 || y < 240) bar.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  if (menu && openBtn) {
    openBtn.addEventListener('click', () => {
      menu.showModal();
      document.body.classList.add('is-locked');
      openBtn.setAttribute('aria-expanded', 'true');
    });
    menu.addEventListener('close', () => {
      document.body.classList.remove('is-locked');
      openBtn.setAttribute('aria-expanded', 'false');
    });
    menu.querySelector('[data-menu-close]').addEventListener('click', () => menu.close());
    // Same-page anchors close the menu before scrolling
    menu.querySelectorAll('a[href]').forEach(a => a.addEventListener('click', () => menu.close()));
  }
}
