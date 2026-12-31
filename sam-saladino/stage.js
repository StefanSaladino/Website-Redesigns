/* Flat to real: the Toss poster leaves the pile, stands up flat, then settles into the bus shelter.
   One set of four corners is moved through three poses and turned into a matrix3d, so only
   transform and opacity change while the page scrolls. */
(() => {
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  /* Corners of the poster panel in the shelter picture, in source pixels: tl, tr, br, bl */
  const PANEL = [[1704, 805], [3152, 592], [3140, 3328], [1617, 3238]];
  const WIDE = { x: 0, y: 0, w: 6144, h: 4096 };
  const TALL = { x: 1250, y: 0, w: 2500, h: 4096 };
  const RATIO = 1807 / 1200;

  /* cx, cy, width and turn of the poster to its four corners */
  function box(cx, cy, w, deg) {
    const h = w * RATIO, a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
      const x = i * w / 2, y = j * h / 2;
      return [cx + x * c - y * s, cy + x * s + y * c];
    });
  }

  /* Matrix that carries a w by h rectangle at 0,0 onto four corners */
  function warp(w, h, q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
    const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / d, i = (dx1 * sy - sx * dy1) / d;
    const a = x1 - x0 + g * x1, b = x3 - x0 + i * x3, e = y1 - y0 + g * y1, f = y3 - y0 + i * y3;
    return [a / w, e / w, 0, g / w, b / h, f / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1];
  }

  /* Everything the opening needs at scroll position p (0 to 1) */
  function pose(p, v) {
    const crop = v.phone ? TALL : WIDE;
    const near = mix(1.12, 1, ease(span(p, .44, .76)));
    const s = Math.max(v.w / crop.w, v.tall / crop.h) * near;
    const mid = PANEL.reduce((t, c) => t + c[0], 0) / 4 - crop.x;
    const want = v.phone ? v.w * .46 - mid * s : (v.w - crop.w * s) * .3;
    const x = clamp(want, v.w - crop.w * s, 0), y = (v.tall - crop.h * s) * .5;
    const home = PANEL.map(([a, b]) => [x + (a - crop.x) * s, y + (b - crop.y) * s]);
    const flatW = Math.min(v.h * .8 / RATIO, v.w * .8);
    const lift = ease(span(p, .08, .34)), settle = ease(span(p, .44, .76));
    const up = box(mix(v.px, v.w / 2, lift), mix(v.py, v.h * .5 + 14, lift), mix(v.pw, flatW, lift), mix(v.turn, 0, lift));
    return {
      corners: up.map((c, n) => [mix(c[0], home[n][0], settle), mix(c[1], home[n][1], settle)]),
      scene: { x, y, w: crop.w * s, h: crop.h * s, o: ease(span(p, .5, .7)) },
      clear: span(p, .06, .36), border: 1 - ease(span(p, .44, .54)), arrived: p > .78
    };
  }

  if (typeof module !== 'undefined') { module.exports = { pose, warp, box, RATIO }; return; }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const opening = document.getElementById('opening'), stage = document.getElementById('stage');
  const scene = document.getElementById('scene'), poster = document.getElementById('poster');
  const name = document.getElementById('name'), arrive = document.getElementById('arrive');
  const edge = poster.querySelector('.edge'), prints = [...document.querySelectorAll('.print')];
  const hung = [...document.querySelectorAll('.hung')];
  let v = null, last = -1, queued = false, live = false, wasWide = 0;

  function num(el, k) { return parseFloat(getComputedStyle(el).getPropertyValue(k)); }

  function measure() {
    const w = document.documentElement.clientWidth, phone = matchMedia('(max-width:740px)').matches;
    live = !still.matches && innerHeight >= 480;
    opening.classList.toggle('live', live);
    if (!live) { poster.style.transform = scene.style.transform = scene.style.opacity = name.style.transform = name.style.opacity = edge.style.opacity = ''; prints.forEach(e => { e.style.transform = ''; e.style.visibility = ''; }); return; }
    const h = document.getElementById('table').offsetHeight, tall = stage.offsetHeight, k = phone ? 'm' : '';
    const pw = poster.offsetWidth;
    v = { w, h, tall, phone, pw, px: w * num(poster, `--${k}x`) / 100, py: h * num(poster, `--${k}y`) / 100, turn: num(poster, `--${k}r`) };
    opening.style.setProperty('--gap', phone ? '12px' : '32px');
    v.prints = prints.filter(e => e.offsetWidth).map((el, n) => {
      const x = num(el, `--${k}x`) / 100 * w, y = num(el, `--${k}y`) / 100 * h;
      let dx = x - v.px, dy = y - v.py; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const far = Math.max(w, h) * .62 + el.offsetWidth;
      return { el, dx: dx * far, dy: dy * far * .8, r: num(el, `--${k}r`), late: (n % 4) * .06 };
    });
    const end = pose(1, v).scene;
    v.sw = end.w; scene.style.width = end.w + 'px'; scene.style.height = end.h + 'px';
    last = -1;
  }

  function paint() {
    queued = false;
    if (live) {
      const r = opening.getBoundingClientRect(), p = clamp(-r.top / (opening.offsetHeight - stage.offsetHeight));
      if (p !== last) {
        last = p;
        const s = pose(p, v);
        poster.style.transform = `matrix3d(${warp(v.pw, v.pw * RATIO, s.corners).map(n => +n.toFixed(7)).join()})`;
        edge.style.opacity = s.border;
        scene.style.transform = `translate3d(${s.scene.x}px,${s.scene.y}px,0) scale(${s.scene.w / v.sw})`;
        scene.style.opacity = s.scene.o;
        name.style.transform = `translateY(calc(-100% + ${ease(span(s.clear, 0, .6)) * v.h * .4}px))`;
        name.style.opacity = 1 - span(s.clear, .3, .6);
        for (const c of v.prints) {
          const t = ease(span(s.clear, c.late, .8 + c.late));
          c.el.style.transform = `translate(-50%,-50%) translate3d(${c.dx * t}px,${c.dy * t}px,0) rotate(${c.r * (1 + t)}deg)`;
          c.el.style.visibility = t === 1 ? 'hidden' : '';
        }
        arrive.classList.toggle('on', s.arrived);
      }
    }
    if (!still.matches) for (const el of hung) {
      const b = el.parentNode.getBoundingClientRect();
      if (b.top < innerHeight * 1.2 && b.bottom > 0) el.style.setProperty('--k', (1 - ease(clamp((innerHeight - b.top) / (innerHeight * .62)))).toFixed(3));
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  /* Phone address bars change the height while scrolling. Only a new width needs a new layout there. */
  function resized() { if (innerWidth !== wasWide || matchMedia('(hover:hover)').matches) { wasWide = innerWidth; measure(); } queue(); }

  wasWide = innerWidth; measure(); paint();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', resized);
  addEventListener('pageshow', () => { last = -1; queue(); });
  still.addEventListener('change', () => { measure(); queue(); });
})();
