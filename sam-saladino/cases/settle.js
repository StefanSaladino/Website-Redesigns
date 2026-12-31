/* Flat to real, for the case studies. A flat piece of artwork fills the screen, then settles onto
   the thing it was made for. Four corners become one matrix3d, so only transform and opacity move. */
(() => {
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  /* Matrix that carries a w by h rectangle at 0,0 onto four corners: tl, tr, br, bl */
  function warp(w, h, q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
    const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / d, i = (dx1 * sy - sx * dy1) / d;
    const a = x1 - x0 + g * x1, b = x3 - x0 + i * x3, e = y1 - y0 + g * y1, f = y3 - y0 + i * y3;
    return [a / w, e / w, 0, g / w, b / h, f / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1];
  }

  /* v: w, h, pic [w,h], q corners in the picture, ratio h/w of the art, wide share of the screen, fit */
  function pose(p, v) {
    const t = ease(span(p, .16, .74)), near = mix(1.14, 1, t);
    const base = v.fit === 'width' ? v.w / v.pic[0] : Math.max(v.w / v.pic[0], v.h / v.pic[1]);
    const s = base * near, pw = v.pic[0] * s, ph = v.pic[1] * s;
    const mx = v.q.reduce((n, c) => n + c[0], 0) / 4 * s, my = v.q.reduce((n, c) => n + c[1], 0) / 4 * s;
    const put = (want, room) => room <= 0 ? clamp(want, room, 0) : room / 2;
    const x = put(v.w * v.at[0] - mx, v.w - pw), y = put(v.h * v.at[1] - my, v.h - ph);
    const fw = Math.min(v.w * v.wide, v.h * .78 / v.ratio), fh = fw * v.ratio, l = (v.w - fw) / 2, o = (v.h - fh) / 2;
    const flat = [[l, o], [l + fw, o], [l + fw, o + fh], [l, o + fh]];
    return {
      corners: flat.map((c, n) => [mix(c[0], x + v.q[n][0] * s, t), mix(c[1], y + v.q[n][1] * s, t)]),
      scene: { x, y, s: near, w: pw / near }, seen: ease(span(p, .34, .62)), art: 1 - span(p, .8, .92), copy: 1 - span(p, .06, .24)
    };
  }

  if (typeof module !== 'undefined') { module.exports = { pose, warp }; return; }

  const still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width:740px)');
  const nums = s => s.trim().split(/[ ,]+/).map(Number);
  const all = [...document.querySelectorAll('.settle')].map(root => ({
    root, stage: root.querySelector('.settle-stage'), scene: root.querySelector('.settle-scene'),
    art: root.querySelector('.settle-art'), cover: null, copy: root.querySelector('.settle-copy'), v: null, last: -1
  }));
  let queued = false, wide = innerWidth;

  function measure() {
    for (const k of all) {
      const on = !still.matches && innerHeight >= 480, d = k.root.dataset;
      k.root.classList.toggle('live', on); k.last = -1;
      if (!on) { k.v = null; for (const e of [k.scene, k.art, k.copy]) if (e) e.removeAttribute('style'); continue; }
      const m = narrow.matches && d.mpic, q = nums(m ? d.mq : d.q);
      k.v = {
        w: k.stage.clientWidth, h: k.stage.offsetHeight, pic: nums(m ? d.mpic : d.pic),
        q: [0, 2, 4, 6].map(n => [q[n], q[n + 1]]), ratio: +d.ratio, wide: +(narrow.matches ? d.mwide || .92 : d.wide || .92),
        fit: m ? d.mfit : '', at: nums(narrow.matches ? d.mat || '.5 .5' : d.at || '.5 .5')
      };
      if (d.cover) {
        /* Blank the artwork in the picture until the flat piece has landed on it */
        if (!k.cover) { k.cover = document.createElement('i'); k.cover.className = 'settle-cover'; k.cover.style.background = d.cover; k.scene.append(k.cover); }
        k.cover.style.clipPath = `polygon(${k.v.q.map(([x, y]) => `${(x / k.v.pic[0] * 100).toFixed(3)}% ${(y / k.v.pic[1] * 100).toFixed(3)}%`).join()})`;
      }
      k.aw = k.art.offsetWidth; k.scene.style.width = pose(1, k.v).scene.w + 'px';
    }
  }
  function paint() {
    queued = false;
    for (const k of all) {
      if (!k.v) continue;
      const r = k.root.getBoundingClientRect(), p = clamp(-r.top / (r.height - k.v.h));
      if (p === k.last || r.top > innerHeight * 1.5 || r.bottom < -innerHeight) continue;
      k.last = p;
      const s = pose(p, k.v);
      k.art.style.transform = `matrix3d(${warp(k.aw, k.aw * k.v.ratio, s.corners).map(n => +n.toFixed(7)).join()})`;
      k.art.style.opacity = s.art;
      k.scene.style.transform = `translate3d(${s.scene.x}px,${s.scene.y}px,0) scale(${s.scene.s})`;
      k.scene.style.opacity = s.seen;
      if (k.cover) k.cover.style.visibility = p < .79 ? 'visible' : 'hidden';
      if (k.copy) k.copy.style.opacity = s.copy;
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  measure(); paint();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== wide || matchMedia('(hover:hover)').matches) { wide = innerWidth; measure(); } queue(); });
  addEventListener('load', () => { measure(); queue(); });
  addEventListener('pageshow', () => { all.forEach(k => { k.last = -1; }); queue(); });
  still.addEventListener('change', () => { measure(); queue(); });
})();
