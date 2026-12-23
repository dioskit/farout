/* Shared UI: scroll reveals, expandable stage cards, waitlist form */
document.documentElement.classList.add('js');
{
  /* Reveal on scroll, with a small stagger between siblings */
  const revealer = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    revealer.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.08 + 's');
    revealer.observe(el);
  });

  /* Stage cards: toggle details (reference: line-up cards that open a bio) */
  document.querySelectorAll('.stage__toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* Waitlist form. Prototype only: stores in this browser.
     Swap submitWaitlist() for a real endpoint (Mailchimp, ConvertKit, Sheets...). */
  const submitWaitlist = async data => {
    try {
      const list = JSON.parse(localStorage.getItem('farout-waitlist') || '[]');
      list.push({ ...data, at: new Date().toISOString() });
      localStorage.setItem('farout-waitlist', JSON.stringify(list));
    } catch (_) { /* storage unavailable */ }
    await new Promise(r => setTimeout(r, 500));
  };

  document.querySelectorAll('form[data-waitlist]').forEach(form => {
    const name = form.querySelector('[name=name]');
    const email = form.querySelector('[name=email]');
    const okEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
    const mark = (input, bad) => {
      input.closest('.field').classList.toggle('is-bad', bad);
      input.setAttribute('aria-invalid', String(bad));
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const badN = !name.value.trim(), badE = !okEmail(email.value);
      mark(name, badN); mark(email, badE);
      if (badN || badE) return (badN ? name : email).focus();
      const btn = form.querySelector('[type=submit]');
      btn.disabled = true; btn.textContent = 'Adding you…';
      await submitWaitlist({ name: name.value.trim(), email: email.value.trim(), page: location.pathname });
      form.querySelector('.form__fields').hidden = true;
      const done = form.querySelector('.form__done');
      done.querySelector('[data-name]').textContent = name.value.trim().split(' ')[0];
      done.hidden = false; done.focus();
      form.reset();
    });
  });
}
