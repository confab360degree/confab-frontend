// Scroll effects: smooth glide, reveal on scroll, count-up numbers, hero parallax.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function countUp(el, end) {
  if (!el) return;
  const start = performance.now();
  const step = now => {
    const p = Math.min(Math.max((now - start) / 1400, 0), 1);
    el.textContent = Math.round(end * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if (!still && window.Lenis) {
  const lenis = new Lenis({ lerp: 0.08 });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    e.preventDefault();
    lenis.scrollTo(href, { offset: -60 });
  });
}

if (!still) {
  const header = document.querySelector('header');
  if (header) {
    addEventListener(
      'scroll',
      () => header.style.setProperty('--y', Math.min(scrollY, header.offsetHeight) + 'px'),
      { passive: true }
    );
  }

  const main = document.querySelector('main');
  const io = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    target.classList.add('in');
    if (target.dataset.count) countUp(target.querySelector('b'), +target.dataset.count);
    io.unobserve(target);
  }), { rootMargin: '0px 0px -8% 0px' });

  const scan = () => document.querySelectorAll('main h2, .grid > *, #themeList > *, .stats > *, .cols, .qr-box').forEach((el, i) => {
    if (el.classList.contains('rv')) return;
    el.classList.add('rv');
    el.style.setProperty('--d', (i % 4) * 90 + 'ms');
    io.observe(el);
  });

  if (main) {
    new MutationObserver(scan).observe(main, { childList: true, subtree: true });
  }
  scan();
}