/* Undercroft demo site: shared behaviour for every page. No libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav: solid once you leave the top; menu button on phones. */
  const nav = $('#nav');
  if (nav) {
    const solid = () => nav.classList.toggle('is-solid', scrollY > 40 || document.body.dataset.page !== 'home');
    solid();
    addEventListener('scroll', solid, { passive: true });
    // Home on phones: the top bar's play button waits until the hero's own buttons have scrolled away.
    const cta = $('.hero__cta');
    if (cta && 'IntersectionObserver' in window) {
      nav.classList.add('cta-here');
      new IntersectionObserver(([e]) => nav.classList.toggle('cta-here', e.isIntersecting)).observe(cta);
    }
    const menu = $('.nav__menu', nav);
    menu?.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menu.setAttribute('aria-expanded', String(open));
    });
  }

  /* Depth gauge: where on the way down you are. Sections name their place with data-depth. */
  const gauge = $('#gauge');
  if (gauge) {
    const fill = $('.gauge__fill', gauge);
    const dot = $('.gauge__dot', gauge);
    const label = $('.gauge__label', gauge);
    const marks = $$('[data-depth]');
    let last = '';
    let quiet = 0;
    // sizes are measured only when the page changes size, never while scrolling
    let max = 0, h = 0, tops = [];
    const measure = () => { max = document.documentElement.scrollHeight - innerHeight; h = gauge.clientHeight; tops = marks.map((m) => m.getBoundingClientRect().top + scrollY); };
    let on = null;
    const tick = () => {
      const k = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      fill.style.clipPath = `inset(0 -12px ${((1 - k) * 100).toFixed(2)}% -12px)`;
      dot.style.translate = label.style.translate = `0 ${(k * h).toFixed(1)}px`;
      const o = scrollY > innerHeight * 0.5; if (o !== on) { on = o; gauge.classList.toggle('is-on', o); }
      // The place is the last marked element whose top has passed the middle of the screen.
      let cur = marks[0];
      marks.forEach((m, i) => { if (tops[i] - scrollY < innerHeight * 0.5) cur = m; });
      const key = cur ? cur.dataset.depth + '|' + (cur.dataset.sub || '') : '';
      if (key !== last && cur) {
        last = key;
        label.innerHTML = `<span></span><small></small>`;
        label.firstChild.textContent = cur.dataset.depth;
        label.lastChild.textContent = cur.dataset.sub || '';
        label.classList.remove('is-quiet');
        clearTimeout(quiet);
        quiet = setTimeout(() => label.classList.add('is-quiet'), 1800);
      }
    };
    let raf = 0;
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); }, { passive: true });
    const remeasure = () => { measure(); tick(); };
    addEventListener('resize', remeasure); addEventListener('load', remeasure);
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
    remeasure();
  }

  /* Pictures ease in as they arrive. Words never wait. */
  const shows = $$('.show');
  if (shows.length) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    shows.forEach((s) => io.observe(s));
  }

  /* Hero: the clock follows the recorded dusk (17:24 to 21:36 over the clip). Pause videos out of view. */
  const hv = $('#heroVideo');
  const clock = $('#heroClock');
  if (hv && clock) {
    let shown = '', heroOn = true, ticking = false;
    const step = () => {
      if (!heroOn) { ticking = false; return; }
      if (hv.duration) {
        const dawn = window.LAB && window.LAB.theme === 'dawn';
        // the morning clip is cut from frame 150 of 479 of the recorded 5:00 to 7:12 run
        const k0 = Math.min(1, hv.currentTime / hv.duration), k = dawn ? 150 / 479 + k0 * (329 / 479) : k0;
        const e = k * k * (3 - 2 * k);
        const h = dawn ? 5.0 + e * 2.2 : 17.4 + e * 4.2;
        const hh = Math.floor(h);
        const mm = Math.floor((h - hh) * 60);
        const t = `${hh}:${String(mm).padStart(2, '0')}`;
        if (t !== shown) { shown = t; clock.textContent = t; }
      }
      requestAnimationFrame(step);
    };
    const go = () => { if (!ticking) { ticking = true; requestAnimationFrame(step); } };
    go();
    const heroEl = hv.closest('.hero');
    if (heroEl && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; if (heroOn) go(); }).observe(heroEl);
  }
  const vids = $$('video');
  if (vids.length && 'IntersectionObserver' in window) {
    const owner = new Map();
    const vio = new IntersectionObserver((es) => es.forEach((e) => {
      const v = owner.get(e.target);
      if (v.id === 'heroVideo') e.target.classList.toggle('is-away', !e.isIntersecting);
      if (reduced) { v.pause(); return; }
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }), { threshold: 0.01 });
    vids.forEach((v) => { const t = v.id === 'heroVideo' && v.closest('.hero') || v; owner.set(t, v); vio.observe(t); });
  }

  /* The descent: the sticky picture follows the floor in the middle of the screen. */
  const floors = $$('.floor[data-step]');
  if (floors.length) {
    const figs = $$('.descent__view figure');
    const set = (i) => {
      floors.forEach((f) => f.classList.toggle('is-on', f.dataset.step === String(i)));
      figs.forEach((f) => f.classList.toggle('is-on', f.dataset.for === String(i)));
    };
    const fio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) set(e.target.dataset.step); }), { rootMargin: '-45% 0px -45% 0px' });
    floors.forEach((f) => fio.observe(f));
    /* Phones: the beats are a row of cards to swipe; dots below say which one you are on. */
    const row = $('.descent__steps');
    if (row) {
      const dots = document.createElement('div');
      dots.className = 'descent__dots';
      dots.setAttribute('role', 'group');
      dots.setAttribute('aria-label', 'Go to a beat');
      const ds = floors.map((f, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.setAttribute('aria-label', `Beat ${i + 1}`);
        d.addEventListener('click', () => row.scrollTo({ left: f.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).scrollPaddingLeft || 0), behavior: reduced ? 'auto' : 'smooth' }));
        dots.append(d);
        return d;
      });
      row.after(dots);
      const mark = () => {
        if (row.scrollWidth <= row.clientWidth + 2) return;
        const k = Math.round(row.scrollLeft / Math.max(1, row.scrollWidth - row.clientWidth) * (floors.length - 1));
        ds.forEach((d, i) => d.setAttribute('aria-current', String(i === k)));
      };
      row.addEventListener('scroll', mark, { passive: true });
      addEventListener('resize', mark);
      mark();
    }
  }

  /* Heroes: pick a race. */
  const racesEl = $('[data-races]');
  if (racesEl && window.UC) {
    const picks = $('.races__picks', racesEl);
    const img = $('#raceImg');
    const name = $('#raceName');
    const life = $('#raceLife');
    const text = $('#raceText');
    const stage = $('.races__stage', racesEl);
    const FACE = { elf: [0.31, 0.2, 0.62], dwarf: [0.47, 0.28, 0.6], orc: [0.55, 0.25, 0.76], human: [0.52, 0.2, 0.7], gnome: [0.47, 0.47, 0.78], halfling: [0.45, 0.27, 0.74], tree: [0.52, 0.29, 0.82], revenant: [0.4, 0.27, 0.8] };
    const btns = UC.races.map((r, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', r.name);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<img src="img/heroes/${r.id}.webp" alt="" loading="lazy">`;
      // each pick is framed on the hero's head: centre (x, y) and head width, as fractions of that picture
      const f = FACE[r.id]; if (f) { b.classList.add('is-face'); b.style.cssText = `--fx:${f[0]};--fy:${f[1]};--fw:${f[2]}`; }
      b.addEventListener('click', () => pick(i));
      picks.appendChild(b);
      return b;
    });
    UC.races.forEach((r) => { const p = new Image(); p.src = `img/heroes/${r.id}.webp`; });
    let cur = -1;
    const pick = (i) => {
      if (i === cur) return;
      cur = i;
      const r = UC.races[i];
      btns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      stage.style.setProperty('--glow', r.glow);
      img.classList.add('is-out');
      setTimeout(() => {
        img.src = `img/heroes/${r.id}.webp`;
        img.alt = `${r.name} hero`;
        img.classList.remove('is-out');
      }, reduced ? 0 : 220);
      name.textContent = r.name;
      life.textContent = r.life;
      text.textContent = r.text;
    };
    pick(1);
    picks.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
      pick(n);
      btns[n].focus();
      e.preventDefault();
    });
  }

  /* The road map bucket rides down the shaft by itself: it is sticky in CSS (.shaft__ride), so it moves in step
     with the scroll on every device, with no script. */

  /* Hero platforms: Steam and Mobile say "Coming soon" when pressed. */
  $$('.plat[data-soon]').forEach((b) => {
    const t = $('.plat__t', b);
    const name = t.textContent;
    let timer = 0;
    b.addEventListener('click', () => {
      clearTimeout(timer);
      const swap = (txt, on) => { t.classList.add('is-swap'); setTimeout(() => { t.textContent = txt; b.classList.toggle('is-soon', on); t.classList.remove('is-swap'); }, 180); };
      if (!b.classList.contains('is-soon')) swap('Coming soon', true);
      timer = setTimeout(() => swap(name, false), 2200);
    });
  });

  /* Old and new: drag to compare. */
  const cmp = $('#compare');
  if (cmp) {
    const knob = $('.compare__knob', cmp);
    const setPos = (p) => {
      p = Math.max(0, Math.min(100, p));
      cmp.style.setProperty('--pos', `${p}%`);
      knob.setAttribute('aria-valuenow', String(Math.round(p)));
    };
    const fromX = (x) => { const r = cmp.getBoundingClientRect(); setPos(((x - r.left) / r.width) * 100); };
    let drag = false;
    cmp.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; cmp.setPointerCapture?.(e.pointerId); fromX(e.clientX); });
    cmp.addEventListener('dragstart', (e) => e.preventDefault());
    cmp.addEventListener('pointermove', (e) => { if (drag) fromX(e.clientX); });
    cmp.addEventListener('pointerup', () => { drag = false; });
    cmp.addEventListener('pointercancel', () => { drag = false; });
    knob.addEventListener('keydown', (e) => {
      const now = Number(knob.getAttribute('aria-valuenow'));
      if (e.key === 'ArrowLeft') { setPos(now - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setPos(now + 5); e.preventDefault(); }
    });
    // A slow sweep the first time it comes into view, so it is clear the picture moves.
    if (!reduced) {
      const once = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return;
        once.disconnect();
        const t0 = performance.now();
        const go = (t) => {
          if (drag) return;
          const k = Math.min(1, (t - t0) / 2200);
          setPos(50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k));
          if (k < 1) requestAnimationFrame(go);
        };
        requestAnimationFrame(go);
      }, { threshold: 0.6 });
      once.observe(cmp);
    }
  }

  /* Built in the open: every x.y.0 release from the game's changelog types out on the gnome's screen. */
  const deskStage = $('#deskStage');
  if (deskStage && window.UC) {
    const R = UC.releases;
    const glass = $('#deskGlass');
    const lines = $('.glass__lines', glass);
    const num = $('#deskNum');
    const now = $('#deskNow');
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; return e; };
    // The monitor's glass, as fractions of each clip's own frame (top left, top right, bottom left, bottom right),
    // written by the recorder next to the clips, so a new camera can never leave the words off the glass. Which clip
    // is showing is read from the video itself, and the corners go through the same cover crop the browser uses.
    const small = matchMedia('(max-width: 760px)').matches;
    const video = $('video', deskStage);
    const over = $('#deskOver');
    let quads = null;
    const adj = (m) => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
    const mm = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let t = 0; for (let k = 0; k < 3; k++) t += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = t; } return c; };
    const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
    const basis = (p) => { const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1]; const v = mv(adj(m), [p[3][0], p[3][1], 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
    const place = () => {
      const w = glass.offsetWidth, h = glass.offsetHeight, W = deskStage.clientWidth, H = deskStage.clientHeight;
      if (!W || !H || !quads) return;
      const a = video.videoWidth ? video.videoWidth / video.videoHeight : small ? 1 : 16 / 9;
      const quad = a > 1.2 ? quads.wide : quads.square;
      const s = Math.max(W / a, H);
      const ox = (W - a * s) / 2, oy = (H - s) / 2;
      // a hair inside the bezel, so nothing ever sits on the frame
      const cx = quad.reduce((t, p) => t + p[0], 0) / 4, cy = quad.reduce((t, p) => t + p[1], 0) / 4;
      const pts = quad.map(([x, y]) => [ox + (cx + (x - cx) * 0.97) * a * s, oy + (cy + (y - cy) * 0.97) * s]);
      const t = mm(basis(pts), adj(basis([[0, 0], [w, 0], [0, h], [w, h]])));
      const n = t.map((x) => x / t[8]);
      glass.style.transform = `matrix3d(${n[0]},${n[3]},0,${n[6]},${n[1]},${n[4]},0,${n[7]},0,0,1,0,${n[2]},${n[5]},0,1)`;
      // the mask (what stands in front of the glass) laid on the same cover box as the clip
      const key = a > 1.2 ? 'wide' : 'square';
      if (quads.mask) {
        const url = `url("video/${quads.mask[key]}?v=${quads.v || 0}")`;
        for (const p of ['maskImage', 'webkitMaskImage']) over.style[p] = url;
        for (const p of ['maskSize', 'webkitMaskSize']) over.style[p] = `${a * s}px ${s}px`;
        for (const p of ['maskPosition', 'webkitMaskPosition']) over.style[p] = `${ox}px ${oy}px`;
      }
      // and if his head covers the glass's left edge, the lines start just past it
      const pad = (quads.pad && quads.pad[key]) || 0;
      lines.style.paddingLeft = pad ? `${(small ? 14 : 28) + pad * w}px` : '';
      glass.classList.add('is-placed');
    };
    fetch('video/devdesk-screen.json', { cache: 'no-cache' }).then((r) => r.json()).then((q) => { quads = q; place(); }).catch(() => {});
    video.addEventListener('loadedmetadata', place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(deskStage); else { place(); addEventListener('resize', place); }

    const keep = small ? 5 : 9;
    const show = (k) => {
      const r = R[k];
      const line = mk('div', 'glass__line', '');
      line.append(mk('span', 'v', r.v), mk('span', '', r.title));
      lines.append(line);
      while (lines.children.length > keep) lines.firstChild.remove();
      num.textContent = r.v;
      now.firstChild.textContent = r.title;
      now.lastChild.textContent = r.key;
    };
    let i = 0, timer = 0, started = false;
    const run = () => {
      clearTimeout(timer);
      if (i >= R.length) return;
      show(i++);
      if (i < R.length) timer = setTimeout(run, i < 4 ? 900 : 620);
    };
    const replay = () => {
      lines.textContent = '';
      i = 0;
      if (reduced) { R.forEach((_, k) => show(k)); i = R.length; } else run();
    };
    $('#deskReplay').addEventListener('click', replay);
    // The finished state is there from the start; the typing runs the first time the desk comes on screen.
    R.forEach((_, k) => show(k));
    if (!reduced) {
      new IntersectionObserver((es) => { if (!started && es[0].isIntersecting) { started = true; replay(); } }, { threshold: 0.4 }).observe(deskStage);
    }
    // Less motion: every update as a plain list under the still picture.
    const all = $('#deskAll');
    R.forEach((r) => { const li = mk('li', '', ''); li.append(mk('b', '', r.v), mk('span', '', r.title)); all.append(li); });
  }

  /* Field guide: highlight the chapter you are reading. */
  const toc = $$('.toc a');
  if (toc.length) {
    const map = new Map(toc.map((a) => [a.getAttribute('href').slice(1), a]));
    const tio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      toc.forEach((a) => a.classList.remove('is-on'));
      map.get(e.target.id)?.classList.add('is-on');
    }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.chapter[id]').forEach((c) => tio.observe(c));
  }

  /* Phones: smaller posters; clips below the fold load and play only while on screen. */
  const phone = matchMedia('(max-width: 760px)').matches;
  if (phone) $$('video[data-poster-m]').forEach((v) => { v.poster = v.dataset.posterM; });
  const lazy = $$('video.lazyvid');
  if (lazy.length) {
    const start = (v) => {
      if (!v.dataset.ready) {
        $$('source[data-src]', v).forEach((s) => { s.src = s.dataset.src; });
        v.dataset.ready = '1';
        v.load();
      }
      if (!reduced) v.play().catch(() => {});
    };
    const vio = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting && v.offsetParent !== null) start(v); else if (v.dataset.ready) v.pause();
    }), { rootMargin: '200px 0px' });
    lazy.forEach((v) => vio.observe(v));
  }
})();

/* Stone buttons: every .btn (and the current page in the nav) becomes a carved basalt tablet.
   The stone is inline SVG drawn behind the real text: SVG lighting for the surface, a displaced
   outline for chipped edges, and molten veins in the ends of the main buttons. No canvas.
   If this script fails, the plain CSS buttons stay as they are. */
(() => {
  const labNav = document.documentElement.dataset.nav;
  const els = [...document.querySelectorAll('.btn'), ...(labNav ? [] : document.querySelectorAll('.nav__links a[aria-current="page"]')), ...document.querySelectorAll('.lab-stone')];
  if (!els.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stone = (id, seed, s) => `<filter id="${id}" x="-12%" y="-45%" width="124%" height="200%" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="2" seed="${seed}" result="w"/>
    <feDisplacementMap in="SourceAlpha" in2="w" scale="${5 * s}" xChannelSelector="R" yChannelSelector="G" result="s1"/>
    <feTurbulence type="turbulence" baseFrequency=".25" numOctaves="2" seed="${seed + 3}" result="cw"/>
    <feDisplacementMap in="s1" in2="cw" scale="${1.4 * s}" xChannelSelector="R" yChannelSelector="B" result="shape"/>
    <feTurbulence type="fractalNoise" baseFrequency=".02 .045" numOctaves="4" seed="${seed + 7}" result="l"/>
    <feColorMatrix in="l" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="lA"/>
    <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="${seed + 11}" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="gA"/>
    <feMorphology in="shape" operator="erode" radius="${(3 * s).toFixed(1)}" result="er"/>
    <feGaussianBlur in="er" stdDeviation="${(2.4 * s).toFixed(1)}" result="bev"/>
    <feComposite in="bev" in2="lA" operator="arithmetic" k2=".66" k3=".18" result="h1"/>
    <feComposite in="h1" in2="gA" operator="arithmetic" k2="1" k3=".015" result="h"/>
    <feDiffuseLighting in="h" surfaceScale="6" diffuseConstant="1" lighting-color="#ffdcb6" result="d"><fePointLight x="-70" y="-110" z="170"/></feDiffuseLighting>
    <feSpecularLighting in="h" surfaceScale="6" specularConstant="1.2" specularExponent="36" lighting-color="#fff0dc" result="sp"><feDistantLight azimuth="225" elevation="48"/></feSpecularLighting>
    <feColorMatrix in="l" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="lG"/>
    <feFlood flood-color="#272322" result="bc"/>
    <feComposite in="bc" in2="lG" operator="arithmetic" k1=".35" k2=".88" result="col"/>
    <feComposite in="d" in2="col" operator="arithmetic" k1="2" result="lit"/>
    <feComposite in="sp" in2="lit" operator="arithmetic" k2=".85" k3="1" result="lit2"/>
    <feComposite in="lit2" in2="shape" operator="in" result="face"/>
    <feOffset in="shape" dy="${(4 * s).toFixed(1)}" result="sideA"/>
    <feComposite in="col" in2="sideA" operator="arithmetic" k2=".6" result="sideC"/>
    <feComposite in="sideC" in2="sideA" operator="in" result="side"/>
    <feGaussianBlur in="shape" stdDeviation="${s < 1 ? 3 : 5}" result="sb"/>
    <feOffset in="sb" dy="${s < 1 ? 5 : 9}" result="so"/>
    <feColorMatrix in="so" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .8 0" result="sh"/>
    <feMerge><feMergeNode in="sh"/><feMergeNode in="side"/><feMergeNode in="face"/></feMerge></filter>`;

  const veins = (id, seed, s) => `<filter id="${id}" x="-12%" y="-45%" width="124%" height="200%" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="2" seed="${seed}" result="w"/>
    <feDisplacementMap in="SourceAlpha" in2="w" scale="${5 * s}" xChannelSelector="R" yChannelSelector="G" result="s1"/>
    <feTurbulence type="turbulence" baseFrequency=".25" numOctaves="2" seed="${seed + 3}" result="cw"/>
    <feDisplacementMap in="s1" in2="cw" scale="${1.4 * s}" xChannelSelector="R" yChannelSelector="B" result="shape"/>
    <feMorphology in="shape" operator="erode" radius="${(5 * s).toFixed(1)}" result="inner"/>
    <feTurbulence type="turbulence" baseFrequency=".045 .11" numOctaves="3" seed="${seed + 21}" result="t"/>
    <feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 .5  0 0 0 0 .12  -5.5 0 0 0 1.15" result="v"/>
    <feComposite in="v" in2="inner" operator="in" result="v2"/>
    <feComposite in="v2" in2="SourceGraphic" operator="in" result="v3"/>
    <feGaussianBlur in="v3" stdDeviation="1.2" result="vb"/>
    <feGaussianBlur in="v3" stdDeviation="4.5" result="vb2"/>
    <feColorMatrix in="v3" type="matrix" values="1 0 0 0 0  0 1 0 0 .35  0 0 1 0 .5  0 0 0 1 0" result="core"/>
    <feMerge><feMergeNode in="vb2"/><feMergeNode in="vb2"/><feMergeNode in="vb"/><feMergeNode in="core"/></feMerge></filter>`;

  // The pressed face: everything inside the chipped rim, shaded as sunk (dark under the top inner edge, lit along
  // the bottom inner edge), with ember light leaking along the inside of the rim.
  const sink = (id, seed, s, lit) => `<filter id="${id}" x="-12%" y="-45%" width="124%" height="200%" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="2" seed="${seed}" result="w"/>
    <feDisplacementMap in="SourceAlpha" in2="w" scale="${5 * s}" xChannelSelector="R" yChannelSelector="G" result="s1"/>
    <feTurbulence type="turbulence" baseFrequency=".25" numOctaves="2" seed="${seed + 3}" result="cw"/>
    <feDisplacementMap in="s1" in2="cw" scale="${1.4 * s}" xChannelSelector="R" yChannelSelector="B" result="shape"/>
    <feMorphology in="shape" operator="erode" radius="${(5 * s).toFixed(1)}" result="inner"/>
    <feOffset in="inner" dy="${(4.5 * s).toFixed(1)}" result="dn"/>
    <feComposite in="inner" in2="dn" operator="out" result="top"/>
    <feGaussianBlur in="top" stdDeviation="${(1.6 * s).toFixed(1)}" result="topB"/>
    <feComposite in="topB" in2="inner" operator="in" result="topC"/>
    <feColorMatrix in="topC" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .95 0" result="shade"/>
    <feOffset in="inner" dy="${(-2 * s).toFixed(1)}" result="upo"/>
    <feComposite in="inner" in2="upo" operator="out" result="bot"/>
    <feGaussianBlur in="bot" stdDeviation=".8" result="botB"/>
    <feComposite in="botB" in2="inner" operator="in" result="botC"/>
    <feColorMatrix in="botC" type="matrix" values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .78  0 0 0 .3 0" result="lip"/>
    <feColorMatrix in="inner" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .24 0" result="dim"/>
    <feMorphology in="inner" operator="dilate" radius="${(1.2 * s).toFixed(1)}" result="ring0"/>
    <feMorphology in="inner" operator="erode" radius="${(1.2 * s).toFixed(1)}" result="ring1"/>
    <feComposite in="ring0" in2="ring1" operator="out" result="ring"/>
    <feGaussianBlur in="ring" stdDeviation="${(1.2 * s).toFixed(1)}" result="ringB0"/>
    <feComposite in="ringB0" in2="inner" operator="in" result="ringB"/>
    <feColorMatrix in="ringB" type="matrix" values="0 0 0 0 1  0 0 0 0 .55  0 0 0 0 .18  0 0 0 ${lit ? .3 : .1} 0" result="glow"/>
    <feMerge><feMergeNode in="dim"/><feMergeNode in="shade"/><feMergeNode in="lip"/><feMergeNode in="glow"/></feMerge></filter>`;

  const live = [];
  els.forEach((el, i) => {
    try {
      const btn = el.classList.contains('btn');
      const lit = btn && !el.classList.contains('btn--ghost');
      const small = !btn || !!el.closest('.nav, .desk__ctl') || el.offsetHeight < 50;
      const s = small ? .7 : 1, rx = small ? 5 : 7;
      const id = 'stn' + i, seed = 4 + (i * 13) % 83;
      let html = `<svg class="st-l st-stone" aria-hidden="true" focusable="false"><defs>${stone(id, seed, s)}</defs><rect width="100%" height="100%" rx="${rx}" fill="#fff" filter="url(#${id})"/></svg>`;
      if (lit) {
        html += `<svg class="st-l st-vein" aria-hidden="true" focusable="false"><defs>${veins(id + 'v', seed, s)}
          <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#fff"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
          <rect width="100%" height="100%" rx="${rx}" fill="url(#${id}g)" filter="url(#${id}v)"/></svg>`;
        if (!small && !reduced) html += '<i class="st-mote" aria-hidden="true"></i>'.repeat(5);
        live.push(el);
      }
      if (btn) {
        // On hover the face inside the stone's own rim presses in; the lettering sinks with it, so it is wrapped (still real text).
        const t = document.createElement('span');
        t.className = 'st-t';
        t.append(...el.childNodes);
        el.append(t);
        // The face inside the natural rim sinks: same silhouette as the stone (same seeds), eroded by the rim's width.
        html += `<svg class="st-l st-sink" aria-hidden="true" focusable="false"><defs>${sink(id + 's', seed, s, lit)}</defs><rect width="100%" height="100%" rx="${rx}" fill="#fff" filter="url(#${id}s)"/></svg>`;
        // Touch: the face shows pressed and lit while tapped, then springs back.
        let up = 0;
        el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { clearTimeout(up); el.classList.add('is-pressed'); } });
        const release = () => { clearTimeout(up); up = setTimeout(() => el.classList.remove('is-pressed'), 280); };
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => el.addEventListener(n, release));
      }
      el.insertAdjacentHTML('afterbegin', html);
      el.classList.add('is-stone');
      if (!btn) el.classList.add('is-stone--tag');
      if (small) el.classList.add('is-stone--sm');
    } catch (e) { /* leave the plain button */ }
  });

  /* Veins only breathe while on screen */
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-away', !e.isIntersecting)));
    live.forEach((el) => io.observe(el));
  }
})();
