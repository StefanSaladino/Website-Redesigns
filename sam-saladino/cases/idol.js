/* The ring comes towards you like a lens. Once you are through it, everything is lime. */
(() => {
  const clamp = n => Math.max(0, Math.min(1, n)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.getElementById('lens'), stage = root.querySelector('.lens-stage');
  const [ring, disc, specs, title, intro] = ['ring', 'disc', 'specs', 'title', 'intro'].map(n => document.getElementById(n));
  let v = null, queued = false, wide = innerWidth;
  function measure() {
    root.classList.toggle('live', !still.matches && innerHeight >= 480);
    if (!root.classList.contains('live')) { v = null; for (const e of [ring, disc, specs, title, intro]) e.removeAttribute('style'); return; }
    v = { h: stage.offsetHeight, full: Math.hypot(stage.clientWidth, stage.offsetHeight) / disc.offsetWidth * 1.04 };
  }
  function paint() {
    queued = false; if (!v) return;
    const p = clamp(-root.getBoundingClientRect().top / (root.offsetHeight - v.h)), t = ease(span(p, .04, .62));
    const s = mix(1, v.full, t * t);
    ring.style.transform = `scale(${s})`; ring.style.opacity = 1 - span(p, .2, .4);
    disc.style.transform = `scale(${s})`;
    specs.style.opacity = ease(span(p, .34, .56)); specs.style.transform = `scale(${mix(1.25, 1, ease(span(p, .34, .8)))})`;
    intro.style.opacity = 1 - span(p, .02, .14);
    title.style.opacity = span(p, .6, .74); title.style.transform = `translateY(${mix(40, 0, ease(span(p, .6, .8)))}px)`;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  measure(); paint();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== wide || matchMedia('(hover:hover)').matches) { wide = innerWidth; measure(); } queue(); });
  addEventListener('load', () => { measure(); queue(); });
  addEventListener('pageshow', queue);
  still.addEventListener('change', () => { measure(); queue(); });
})();
