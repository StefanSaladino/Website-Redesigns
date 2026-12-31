/* The ribbon under the logo unrolls down the page, then opens into the flag the next part sits on. */
(() => {
  const clamp = n => Math.max(0, Math.min(1, n)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.getElementById('flag'), stage = root.querySelector('.flag-stage'), logo = document.getElementById('logo');
  const copy = document.getElementById('flag-copy'), bars = [...root.querySelectorAll('.bar')];
  /* Where the three stripes sit across the logo, as shares of its width */
  const CUT = [.34, .4445, .5555, .66];
  let v = null, queued = false, wide = innerWidth;
  function measure() {
    root.classList.toggle('live', !still.matches && innerHeight >= 480);
    if (!root.classList.contains('live')) { v = null; bars.forEach(b => { b.style.transform = ''; }); copy.style.opacity = ''; return; }
    const w = stage.clientWidth, h = stage.offsetHeight, a = logo.getBoundingClientRect(), b = stage.getBoundingClientRect();
    const side = parseFloat(getComputedStyle(root).getPropertyValue('--side')) / 100 * w;
    v = { w, h, x: CUT.map(c => a.left - b.left + a.width * c), top: a.top - b.top + a.height * .3, end: [0, side, w - side, w] };
  }
  function paint() {
    queued = false; if (!v) return;
    const p = clamp(-root.getBoundingClientRect().top / (root.offsetHeight - v.h));
    const drop = ease(span(p, 0, .32)), open = ease(span(p, .36, .9));
    bars.forEach((b, n) => {
      const l = mix(v.x[n], v.end[n], open), r = mix(v.x[n + 1], v.end[n + 1], open) + 1, t = mix(v.top, 0, open);
      const base = mix(v.top + v.h * .02, v.h + 2, drop);
      b.style.transform = `translate3d(${l}px,${t}px,0) scale(${(r - l) / v.w},${Math.max(0, base - t) / v.h})`;
    });
    copy.style.opacity = 1 - span(p, .02, .2);
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  const go = () => { measure(); paint(); };
  go(); if (!logo.complete) logo.addEventListener('load', go);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== wide || matchMedia('(hover:hover)').matches) { wide = innerWidth; measure(); } queue(); });
  addEventListener('load', go);
  addEventListener('pageshow', queue);
  still.addEventListener('change', go);
})();
