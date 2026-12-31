/* Prints hang at a slight tilt and straighten as they come up the screen. The box on the packaging page turns. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), hung = [...document.querySelectorAll('.hung')];
  const clamp = n => Math.max(0, Math.min(1, n)), ease = t => t * t * (3 - 2 * t);
  let queued = false;
  function paint() {
    queued = false; if (still.matches) return;
    for (const el of hung) {
      const b = el.parentNode.getBoundingClientRect();
      if (b.top < innerHeight * 1.2 && b.bottom > 0) el.style.setProperty('--k', (1 - ease(clamp((innerHeight - b.top) / (innerHeight * .62)))).toFixed(3));
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  paint();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('pageshow', queue);

  /* Ask for each picture a couple of screens early, so no frame arrives empty */
  if ('IntersectionObserver' in window) {
    const soon = new IntersectionObserver(all => { for (const e of all) if (e.isIntersecting) { e.target.loading = 'eager'; soon.unobserve(e.target); } }, { rootMargin: '250% 0px' });
    document.querySelectorAll('img[loading=lazy]').forEach(i => soon.observe(i));
  }

  const box = document.getElementById('box'), dial = document.getElementById('dial');
  if (!box) return;
  const turn = () => box.style.setProperty('--y', dial.value + 'deg');
  dial.addEventListener('input', turn); turn();
  const grip = box.parentNode; let from = null;
  grip.addEventListener('pointerdown', e => { from = [e.clientX, +dial.value]; });
  grip.addEventListener('pointermove', e => { if (from) { dial.value = from[1] + (e.clientX - from[0]) * .16; turn(); } });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) grip.addEventListener(k, () => { from = null; });
})();
