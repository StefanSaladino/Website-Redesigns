/* The mark starts close enough to read its scrollwork, then pulls back to the whole lockup. */
(() => {
  const clamp = n => Math.max(0, Math.min(1, n)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const pull = document.getElementById('pull'), art = document.getElementById('art'), copy = document.getElementById('copy');
  const stage = pull.querySelector('.pull-stage');
  let v, queued = false, wide = innerWidth;
  function measure() {
    pull.classList.remove('live'); art.style.transform = copy.style.opacity = '';
    if (still.matches || innerHeight < 480) { v = null; return; }
    const a = art.getBoundingClientRect(), b = stage.getBoundingClientRect(), h = b.height;
    const from = { x: a.left, y: a.top - b.top, w: a.width };
    pull.classList.add('live');
    const w = art.offsetWidth, tall = art.offsetHeight, fit = Math.min(h * .66 / tall, innerWidth * .62 / w);
    v = { from, fit, x: (document.documentElement.clientWidth - w * fit) / 2, y: (h - tall * fit) / 2 + 12 };
  }
  function paint() {
    queued = false; if (!v) return;
    const p = clamp(-pull.getBoundingClientRect().top / (pull.offsetHeight - stage.offsetHeight)), t = ease(clamp(p / .82));
    art.style.transform = `translate3d(${mix(v.from.x, v.x, t)}px,${mix(v.from.y, v.y, t)}px,0) scale(${mix(1, v.fit, t)})`;
    copy.style.opacity = 1 - clamp((p - .08) / .22);
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  measure(); paint();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== wide || matchMedia('(hover:hover)').matches) { wide = innerWidth; measure(); } queue(); });
  addEventListener('load', () => { measure(); queue(); });
  addEventListener('pageshow', queue);
  still.addEventListener('change', () => { measure(); queue(); });
})();
