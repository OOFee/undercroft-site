/* Undercroft demo site: shared behaviour for every page. No libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Nav: solid once you leave the top; menu button on phones. */
  const nav = $('#nav');
  if (nav) {
    const solid = () => nav.classList.toggle('is-solid', scrollY > 40 || document.body.dataset.page !== 'home');
    solid();
    addEventListener('scroll', solid, { passive: true });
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
  }

  /* Bring a torch: monsters show only where the light falls. */
  const dark = $('.dark');
  if (dark) {
    const beasts = $$('.beast', dark);
    const light = (x, y) => {
      const r = dark.getBoundingClientRect();
      dark.style.setProperty('--mx', `${x - r.left}px`);
      dark.style.setProperty('--my', `${y - r.top}px`);
      const reach = Math.max(220, Math.min(380, r.width * 0.24));
      beasts.forEach((b) => {
        const br = b.getBoundingClientRect();
        const d = Math.hypot(br.left + br.width / 2 - x, br.top + br.height * 0.45 - y);
        const k = Math.max(0, 1 - d / reach);
        b.style.setProperty('--lit', (0.16 + k * 0.92).toFixed(3));
        b.style.setProperty('--sat', (0.4 + k * 0.7).toFixed(3));
        b.style.setProperty('--lit-o', Math.min(1, k * 1.8).toFixed(3));
      });
    };
    if (reduced) {
      beasts.forEach((b) => { b.style.setProperty('--lit', '1'); b.style.setProperty('--sat', '1'); b.style.setProperty('--lit-o', '1'); });
    } else if (fine) {
      const hint = document.createElement('div');
      hint.className = 'dark__hint';
      hint.textContent = 'Move your light over them';
      dark.appendChild(hint);
      dark.addEventListener('pointermove', (e) => light(e.clientX, e.clientY));
      dark.addEventListener('pointerleave', () => beasts.forEach((b) => { b.style.setProperty('--lit', '0.16'); b.style.setProperty('--sat', '0.4'); b.style.setProperty('--lit-o', '0'); }));
    } else {
      // Touch: tap to hold the torch there; until then it wanders on its own.
      let t0 = performance.now();
      let held = false;
      let on = false;
      const wander = (t) => {
        if (!held && on) {
          const r = dark.getBoundingClientRect();
          const k = ((t - t0) / 9000) % 1;
          const x = r.left + r.width * (0.12 + 0.76 * (0.5 - 0.5 * Math.cos(k * Math.PI * 2)));
          const y = r.top + r.height * (0.62 + 0.08 * Math.sin(k * Math.PI * 4));
          light(x, y);
        }
        requestAnimationFrame(wander);
      };
      new IntersectionObserver((es) => { on = es[0].isIntersecting; }).observe(dark);
      requestAnimationFrame(wander);
      dark.addEventListener('pointerdown', (e) => { held = true; light(e.clientX, e.clientY); });
      dark.addEventListener('pointermove', (e) => { if (held) light(e.clientX, e.clientY); });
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

  /* Releases: every x.y.0 version from the game's changelog. */
  const ribbon = $('#ribbon');
  if (ribbon && window.UC) {
    UC.releases.forEach((r) => {
      const a = document.createElement('a');
      a.href = `roadmap.html#v${r.v}`;
      a.title = r.key;
      a.innerHTML = '<small></small><span></span>';
      a.firstChild.textContent = r.v;
      a.lastChild.textContent = r.title;
      ribbon.appendChild(a);
    });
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
})();
