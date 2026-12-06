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
    const tick = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const k = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const h = gauge.clientHeight;
      fill.style.height = `${k * h}px`;
      dot.style.top = `${k * h}px`;
      label.style.top = `${k * h}px`;
      gauge.classList.toggle('is-on', scrollY > innerHeight * 0.5);
      // The place is the last marked element whose top has passed the middle of the screen.
      let cur = marks[0];
      for (const m of marks) if (m.getBoundingClientRect().top < innerHeight * 0.5) cur = m;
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
    addEventListener('resize', tick);
    tick();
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
    const step = () => {
      if (hv.duration) {
        const k = Math.min(1, hv.currentTime / hv.duration);
        const e = k * k * (3 - 2 * k);
        const h = 17.4 + e * 4.2;
        const hh = Math.floor(h);
        const mm = Math.floor((h - hh) * 60);
        clock.textContent = `${hh}:${String(mm).padStart(2, '0')}`;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const vids = $$('video');
  if (vids.length && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (reduced) { v.pause(); return; }
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }), { threshold: 0.15 });
    vids.forEach((v) => vio.observe(v));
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
    const btns = UC.races.map((r, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', r.name);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<img src="img/heroes/${r.id}.webp" alt="" loading="lazy">`;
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

  /* Phones: the bucket goes down the road map's shaft line as you scroll. */
  const shaft = $('.shaft');
  const sBucket = $('.shaft__bucket');
  if (shaft && sBucket) {
    const rope = $('.shaft__rope');
    const move = () => {
      const r = shaft.getBoundingClientRect();
      const y = Math.max(0, Math.min(r.height, innerHeight * 0.5 - r.top));
      sBucket.style.top = `${y}px`;
      rope.style.height = `${y}px`;
    };
    addEventListener('scroll', move, { passive: true });
    addEventListener('resize', move);
    move();
  }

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

/* Stone buttons: every .btn (and the current page in the nav) becomes a smooth river stone of warm smoky basalt.
   The stone is inline SVG drawn behind the real text: SVG lighting for a soft dome, gentle edges, and on the
   main buttons a warm ember light glowing up from inside, a small glowing coal with a play mark, and embers.
   No canvas, no CSS filters on HTML. If this script fails, the plain CSS buttons stay as they are. */
(() => {
  const els = [...document.querySelectorAll('.btn'), ...document.querySelectorAll('.nav__links a[aria-current="page"]')];
  if (!els.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stone = (id, seed, s) => `<filter id="${id}" x="-8%" y="-40%" width="116%" height="190%" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency=".010 .028" numOctaves="2" seed="${seed}" result="w"/>
    <feDisplacementMap in="SourceAlpha" in2="w" scale="${(2.2 * s).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
    <feTurbulence type="fractalNoise" baseFrequency=".016 .04" numOctaves="3" seed="${seed + 7}" result="l"/>
    <feColorMatrix in="l" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="lA"/>
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="${seed + 11}" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="gA"/>
    <feGaussianBlur in="shape" stdDeviation="${(4.2 * s).toFixed(1)}" result="bev"/>
    <feComposite in="bev" in2="lA" operator="arithmetic" k2=".9" k3=".03" result="h1"/>
    <feComposite in="h1" in2="gA" operator="arithmetic" k2="1" k3=".003" result="h"/>
    <feDiffuseLighting in="h" surfaceScale="5" diffuseConstant="1.05" lighting-color="#ffe4c8" result="d"><feDistantLight azimuth="245" elevation="52"/></feDiffuseLighting>
    <feSpecularLighting in="h" surfaceScale="5" specularConstant=".55" specularExponent="30" lighting-color="#fff2e2" result="sp"><feDistantLight azimuth="250" elevation="38"/></feSpecularLighting>
    <feColorMatrix in="l" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="lG"/>
    <feFlood flood-color="#2c231d" result="bc"/>
    <feComposite in="bc" in2="lG" operator="arithmetic" k1=".7" k2=".72" result="col"/>
    <feComposite in="d" in2="col" operator="arithmetic" k1="1.35" result="lit"/>
    <feComposite in="sp" in2="lit" operator="arithmetic" k2=".5" k3="1" result="lit2"/>
    <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="1" seed="${seed + 5}" result="sn"/>
    <feColorMatrix in="sn" type="matrix" values="0 0 0 0 .86  0 0 0 0 .76  0 0 0 0 .64  0 14 0 0 -9.3" result="spk"/>
    <feComposite in="spk" in2="lit2" operator="arithmetic" k2=".12" k3="1" result="lit3"/>
    <feComposite in="lit3" in2="shape" operator="in" result="face"/>
    <feOffset in="shape" dy="${(3 * s).toFixed(1)}" result="sideA"/>
    <feComposite in="col" in2="sideA" operator="arithmetic" k2=".55" result="sideC"/>
    <feComposite in="sideC" in2="sideA" operator="in" result="side"/>
    <feGaussianBlur in="shape" stdDeviation="${s < 1 ? 3 : 6}" result="sb"/>
    <feOffset in="sb" dy="${s < 1 ? 4 : 8}" result="so"/>
    <feColorMatrix in="so" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .6 0" result="sh"/>
    <feMerge><feMergeNode in="sh"/><feMergeNode in="side"/><feMergeNode in="face"/></feMerge></filter>`;

  // Ember light from inside the lower half, catching the bottom rim. Its own layer, so it can breathe and brighten.
  const glow = (id, rx, s) => `<defs><clipPath id="${id}c"><rect width="100%" height="100%" rx="${rx}"/></clipPath>
      <radialGradient id="${id}r" cx=".5" cy="1.12" r=".78"><stop offset="0" stop-color="#ffc27a" stop-opacity=".95"/><stop offset=".42" stop-color="#ff8a3a" stop-opacity=".42"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#ffb066" stop-opacity="0"/><stop offset="1" stop-color="#ffcf8f" stop-opacity=".9"/></linearGradient></defs>
    <g clip-path="url(#${id}c)"><rect width="100%" height="100%" fill="url(#${id}r)"/><rect width="100%" height="100%" rx="${rx}" fill="none" stroke="url(#${id}e)" stroke-width="${(2.8 * s).toFixed(1)}"/></g>`;

  const PLAY = '<span class="st-dot" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2Z"/></svg></span>';
  const live = [];
  els.forEach((el, i) => {
    try {
      const btn = el.classList.contains('btn');
      const lit = btn && !el.classList.contains('btn--ghost');
      // Small stones (top bar, the gnome's desk, the current page): a lighter stone inside a 44px tap target.
      const small = !btn || !!el.closest('.nav, .desk__ctl') || el.offsetHeight < 50;
      const s = small ? 0.75 : 1, h = el.offsetHeight - (small ? 8 : 0), rx = Math.max(6, Math.round(h * 0.36));
      const id = 'stn' + i, seed = 5 + (i * 17) % 79;
      let html = `<svg class="st-l st-stone" aria-hidden="true" focusable="false"><defs>${stone(id, seed, s)}</defs><rect width="100%" height="100%" rx="${rx}" fill="#fff" filter="url(#${id})"/></svg>`;
      if (lit) {
        el.querySelectorAll(':scope > svg').forEach((x) => x.remove());
        html += `<svg class="st-l st-glow" aria-hidden="true" focusable="false">${glow(id + 'g', rx, s)}</svg>` + PLAY;
        if (!small && !reduced) html += '<i class="st-mote" aria-hidden="true"></i>'.repeat(5);
        live.push(el);
      }
      el.insertAdjacentHTML('afterbegin', html);
      el.classList.add('is-stone');
      if (!btn) el.classList.add('is-stone--tag');
      if (small) el.classList.add('is-stone--sm');
    } catch (e) { /* leave the plain button */ }
  });

  /* The ember light only breathes while on screen */
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-away', !e.isIntersecting)));
    live.forEach((el) => io.observe(el));
  }
})();
