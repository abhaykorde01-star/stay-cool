// script.js
document.addEventListener('DOMContentLoaded', () => {
  // dynamic year
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  // mobile menu toggle + accessibility (focus trap minimal)
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobile-nav');
  let lastFocused = null;
  function openMenu() {
    lastFocused = document.activeElement;
    menuToggle.setAttribute('aria-expanded','true');
    mobileNav.hidden = false; mobileNav.setAttribute('aria-hidden','false');
    const firstLink = mobileNav.querySelector('a[role="menuitem"]');
    firstLink && firstLink.focus();
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    menuToggle.setAttribute('aria-expanded','false');
    mobileNav.hidden = true; mobileNav.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    lastFocused && lastFocused.focus();
  }
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMenu(); else openMenu();
    });
  }
  // close on outside click or Escape
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mobileNav && !mobileNav.hidden) closeMenu(); });
  document.addEventListener('click', (e) => { if (mobileNav && !mobileNav.hidden && !mobileNav.contains(e.target) && !menuToggle.contains(e.target)) closeMenu(); });

  // smooth scroll internal links and close mobile nav on select
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (ev) => {
      const href = a.getAttribute('href'); if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (target) {
        ev.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 20;
        window.scrollTo({ top, behavior: 'smooth' });
        if (mobileNav && !mobileNav.hidden) closeMenu();
      }
    });
  });

  // reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries, o) => { entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); o.unobserve(e.target); } }); }, {threshold:0.15});
    reveals.forEach(r => obs.observe(r));
  } else { reveals.forEach(r => r.classList.add('visible')); }

  // form handling with AJAX fallback
  const form = document.getElementById('quoteForm');
  const formMsg = document.getElementById('formMsg');
  if (form) form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); formMsg.textContent = ''; const name = form.name.value.trim(); const contact = form.contact.value.trim();
    if (name.length < 3) { formMsg.style.color = '#ffbaba'; formMsg.textContent = 'Please enter your full name.'; form.name.focus(); form.name.setAttribute('aria-invalid','true'); return; }
    if (!contact) { formMsg.style.color = '#ffbaba'; formMsg.textContent = 'Please provide a phone number or email.'; form.contact.focus(); form.contact.setAttribute('aria-invalid','true'); return; }
    formMsg.style.color = '#bfffd8'; formMsg.textContent = 'Sending...';
    const payload = { name, contact, message: form.message.value.trim() };
    try {
      // replace '/api/quote' with your real endpoint
      const resp = await fetch('/api/quote', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
      if (!resp.ok) throw new Error('Network error');
      formMsg.style.color = '#bfffd8'; formMsg.textContent = 'Thanks! Your request has been received — we will contact you shortly.'; form.reset();
    } catch (err) {
      // fallback simulated response if no backend
      formMsg.style.color = '#bfffd8'; formMsg.textContent = 'Thanks! (Demo) Your request has been received — we will contact you shortly.'; form.reset();
    }
  });

  // progressive tilt: only on large screens, throttled
  const tiltEls = Array.from(document.querySelectorAll('[data-tilt]'));
  if (tiltEls.length && window.innerWidth >= 980) {
    tiltEls.forEach(el => {
      let last = 0;
      el.addEventListener('pointermove', (ev) => {
        const now = Date.now(); if (now - last < 40) return; last = now;
        const rect = el.getBoundingClientRect(); const x = (ev.clientX - rect.left) / rect.width - 0.5; const y = (ev.clientY - rect.top) / rect.height - 0.5;
        const rx = -y * 4; const ry = x * 6; el.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
});
