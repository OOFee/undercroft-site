/* Design lab (test branch only): builds the extra markup each lab design needs.
   Runs before site.js so anything marked .lab-stone / .btn is carved into stone by site.js. */
(() => {
  const L = window.LAB || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page || 'home';
  const PAGES = [
    { href: 'index.html', key: 'home', name: 'Home', sub: 'The village and the well', n: 'I' },
    { href: 'game.html', key: 'game', name: 'The game', sub: 'How it plays, chapter by chapter', n: 'II' },
    { href: 'roadmap.html', key: 'roadmap', name: 'Road map', sub: "How far down we've dug", n: 'III' },
  ];
  const PLAY = 'https://oofee.github.io/undercroft-play/';
  const playIco = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>';
  const socials = () => { const f = $('.foot nav'); return f ? $$('.social', f).map((a) => a.outerHTML).join('') : ''; };

  /* ---------- NAV ---------- */
  const nav = $('#nav');
  if (nav && L.nav) {
    const menu = $('.nav__menu', nav);
    // the burger becomes three bars that can fold into a cross
    if (menu && L.nav !== 'b') menu.innerHTML = '<span class="lab-burger" aria-hidden="true"><i></i><i></i><i></i></span>';

    if (L.nav === 'a' || L.nav === 'c' || L.nav === 'd') {
      const m = document.createElement('div');
      m.className = 'labmenu labmenu--' + (L.nav === 'd' ? 'a' : L.nav);
      m.id = 'labmenu';
      m.setAttribute('aria-hidden', 'true');
      const rows = PAGES.map((p, i) => `<a class="labmenu__a${p.key === page ? ' is-here' : ''}" href="${p.href}" style="--i:${i}"${p.key === page ? ' aria-current="page"' : ''}>
          <span class="labmenu__n">${L.nav === 'c' ? 'Floor ' + (i + 1) : p.n}</span><span class="labmenu__name">${p.name}</span><span class="labmenu__sub">${p.sub}</span></a>`).join('');
      m.innerHTML = `<div class="labmenu__bg" aria-hidden="true"></div>
        <div class="labmenu__in">
          ${L.nav === 'c' ? '<div class="labmenu__rope" aria-hidden="true"></div><div class="labmenu__bucket" aria-hidden="true"></div>' : ''}
          <nav class="labmenu__links" aria-label="Main">${rows}</nav>
          <div class="labmenu__foot" style="--i:4">
            <a class="btn" href="${PLAY}" target="_blank" rel="noopener">${playIco}Play the demo</a>
            <div class="labmenu__soc">${socials()}</div>
          </div>
        </div>`;
      document.body.append(m);
      // site.js toggles .is-open on the nav; mirror it onto the overlay
      const sync = () => {
        const open = nav.classList.contains('is-open');
        m.classList.toggle('is-open', open);
        m.setAttribute('aria-hidden', String(!open));
        document.documentElement.classList.toggle('lab-locked', open);
      };
      new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) menu.click(); });
      // the menu's origin for the circular reveal = the burger
      const origin = () => { const r = menu.getBoundingClientRect(); m.style.setProperty('--ox', r.left + r.width / 2 + 'px'); m.style.setProperty('--oy', r.top + r.height / 2 + 'px'); };
      menu?.addEventListener('pointerdown', origin); origin();

      if (L.nav === 'c') {
        // the bucket waits at the floor you are on; pick another and it is lowered (or hauled) there first
        const bucket = $('.labmenu__bucket', m), rope = $('.labmenu__rope', m);
        const place = (a, ms) => {
          const box = $('.labmenu__links', m).getBoundingClientRect(), r = $('.labmenu__name', a).getBoundingClientRect();
          const y = r.top - box.top + r.height / 2;
          bucket.style.transition = rope.style.transition = ms ? `transform ${ms}ms cubic-bezier(.5,0,.2,1), height ${ms}ms cubic-bezier(.5,0,.2,1)` : 'none';
          bucket.style.transform = `translateY(${y}px)`; rope.style.height = y + 'px';
        };
        const here = () => $('.is-here', m) || $('.labmenu__a', m);
        new MutationObserver(() => m.classList.contains('is-open') && requestAnimationFrame(() => place(here(), 0))).observe(m, { attributes: true, attributeFilter: ['class'] });
        addEventListener('resize', () => place(here(), 0));
        $$('.labmenu__a', m).forEach((a) => a.addEventListener('click', (e) => {
          if (a.classList.contains('is-here') || reduced || e.metaKey || e.ctrlKey) return;
          e.preventDefault();
          $$('.labmenu__a', m).forEach((x) => x.classList.toggle('is-going', x === a));
          place(a, 520);
          setTimeout(() => { location.href = a.href; }, 560);
        }));
      }
    }

    if (L.nav === 'b') {
      // desktop: the links share one carved slab. phones: a stone tab bar at the thumb, no burger.
      $('.nav__links', nav).classList.add('lab-stone');
      const ico = {
        home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/><path d="M10 19v-4.5h4V19"/>',
        game: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
        roadmap: '<path d="M12 3v11"/><path d="M7 14h10l-1.4 7H8.4z"/><path d="M8.5 14c0-2.5 7-2.5 7 0"/>',
      };
      const t = document.createElement('nav');
      t.className = 'labtabs';
      t.setAttribute('aria-label', 'Main');
      t.innerHTML = `<div class="labtabs__in lab-stone">${PAGES.map((p) => `<a href="${p.href}" class="labtabs__a${p.key === page ? ' is-here' : ''}"${p.key === page ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico[p.key]}</svg><span>${p.name}</span></a>`).join('')}</div>`;
      document.body.append(t);
    }

    if (L.nav === 'c') {
      // desktop: one pool of torchlight sits under the page you are on and follows the pointer along the links
      const links = $('.nav__links', nav);
      const glow = document.createElement('span');
      glow.className = 'labglow';
      glow.setAttribute('aria-hidden', 'true');
      glow.innerHTML = '<i class="labglow__pool"></i><i class="labglow__line"></i>';
      links.append(glow);
      const cur = () => $('a[aria-current="page"]', links);
      const to = (a, snap) => {
        if (!a) { glow.style.opacity = '0'; return; }
        glow.style.opacity = '1';
        glow.style.transition = snap ? 'none' : '';
        glow.style.transform = `translateX(${a.offsetLeft}px)`;
        glow.style.width = a.offsetWidth + 'px';
      };
      const settle = () => to(cur(), true);
      document.fonts?.ready.then(settle); addEventListener('load', settle); addEventListener('resize', settle); settle();
      $$('a', links).forEach((a) => { a.addEventListener('pointerenter', () => to(a)); a.addEventListener('focus', () => to(a)); });
      links.addEventListener('pointerleave', () => to(cur()));
      links.addEventListener('focusout', () => setTimeout(() => { if (!links.contains(document.activeElement)) to(cur()); }));
    }
  }
  /* ---------- FX: the premium pass ---------- */
  if (L.fx) {
    const d = document.documentElement;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    // film grain over everything, very faint
    // a woven knot between sections instead of empty space or a flat rule
    const orn = () => { const o = document.createElement('div'); o.className = 'lab-orn'; o.setAttribute('aria-hidden', 'true'); o.innerHTML = '<i></i><img src="img/logo.svg" alt=""><i></i>'; return o; };
    $$('main > section.sec').slice(1).forEach((s) => { if (s.id !== 'descent') s.before(orn()); });
    $$('.chapter + .chapter').forEach((s) => { s.classList.add('lab-noline'); s.prepend(orn()); });
    // headings are inked in, left to right, as they reach you
    const heads = $$('main .h-xl, main .h-l, .oc h2, .well h2').filter((h) => !h.closest('.rise'));
    // pictures open out of a darker frame
    const pics = $$('.wide, .panelshot, .card--pic, .compare, .shot, .mobile-pic, .descent__view');
    heads.forEach((h) => h.classList.add('lab-ink'));
    pics.forEach((p) => p.classList.add('lab-open'));
    if ('IntersectionObserver' in window && !reduced) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-lit'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
      [...heads, ...pics].forEach((el) => io.observe(el));
    } else [...heads, ...pics].forEach((el) => el.classList.add('is-lit'));

    if (L.fx === 'b') {
      // embers drifting up through the whole page
      const em = document.createElement('div'); em.className = 'lab-embers'; em.setAttribute('aria-hidden', 'true');
      let h = '';
      for (let i = 0; i < 16; i++) {
        const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
        h += `<i style="left:${(r(1) * 100).toFixed(1)}%;--d:${(10 + r(2) * 9).toFixed(1)}s;--w:${(-r(3) * 18).toFixed(1)}s;--s:${(1.6 + r(4) * 1.8).toFixed(1)}px;--x:${(r(5) * 80 - 40).toFixed(0)}px"></i>`;
      }
      em.innerHTML = h; if (!reduced) document.body.append(em);
      const cards = $$('.card, .loop__step, .item, .road__col, .rd, .stat, .facts > div, .races__card, .list li');
      cards.forEach((c) => c.classList.add('lab-card'));
      if (fine) {
        // a torch you carry: warm light around the pointer, and cards catch it at their edges
        const t = document.createElement('div'); t.className = 'lab-torch'; t.setAttribute('aria-hidden', 'true'); document.body.append(t);
        let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0;
        const step = () => { x += (tx - x) * .14; y += (ty - y) * .14; t.style.transform = `translate(${x}px, ${y}px)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(step) : 0; };
        addEventListener('pointermove', (e) => {
          tx = e.clientX; ty = e.clientY; t.style.opacity = '1'; if (!raf && !reduced) raf = requestAnimationFrame(step);
          const c = e.target.closest?.('.lab-card');
          if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }
        }, { passive: true });
        document.addEventListener('pointerleave', () => { t.style.opacity = '0'; });
      } else if ('IntersectionObserver' in window) {
        // phones have no pointer: a card lights up while it passes the middle of the screen
        const mid = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-mid', e.isIntersecting)), { rootMargin: '-40% 0px -40% 0px' });
        cards.forEach((c) => mid.observe(c));
      }
    }
  }

  /* ---------- CHAP: the game page's chapters ---------- */
  if (L.chap && page === 'game') {
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
    const chapters = $$('.chapter');
    chapters.forEach((c, i) => {
      const head = $('.chapter__head', c); if (!head) return;
      head.dataset.n = ROMAN[i];
      head.classList.add('lab-chead');
      const place = $('.place', head); if (place) place.textContent = 'Chapter ' + ROMAN[i];
    });
    // phones: the chapters ride along under the top bar; the one you are in is lit and kept in view
    const bar = document.createElement('nav'); bar.className = 'lab-chbar'; bar.setAttribute('aria-label', 'Chapters');
    bar.innerHTML = `<div class="lab-chbar__in">${$$('.toc a').map((a, i) => `<a href="${a.getAttribute('href')}"><small>${ROMAN[i]}</small>${a.lastChild.textContent.trim()}</a>`).join('')}</div><i class="lab-chbar__fill"></i>`;
    document.body.append(bar);
    const links = $$('a', bar), inner = $('.lab-chbar__in', bar), fill = $('.lab-chbar__fill', bar), guide = $('.guide');
    const setOn = (id) => links.forEach((a) => {
      const on = a.getAttribute('href') === '#' + id; a.classList.toggle('is-on', on);
      if (on) inner.scrollTo({ left: a.offsetLeft - (inner.clientWidth - a.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
    });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id); }), { rootMargin: '-30% 0px -60% 0px' });
      chapters.forEach((c) => io.observe(c));
    }
    const prog = () => {
      const r = guide.getBoundingClientRect();
      bar.classList.toggle('is-on', r.top < 70 && r.bottom > innerHeight * .5);
      fill.style.transform = `scaleX(${Math.min(1, Math.max(0, (70 - r.top) / (r.height - innerHeight * .5)))})`;
    };
    addEventListener('scroll', prog, { passive: true }); prog();
  }

  /* ---------- HERO ---------- */
  const hero = $('.hero');
  if (L.hero && hero) {
    hero.classList.add('lab-hero--' + L.hero);
    // the trailer, in a lightbox (self-hosted here; on the live site this would be the YouTube film)
    const tr = document.createElement('button');
    tr.type = 'button'; tr.className = 'lab-tr'; tr.setAttribute('aria-label', 'A sneaky peek at the game, one minute');
    tr.innerHTML = '<span class="lab-tr__thumb"><img src="video/trailer-thumb.jpg" srcset="video/trailer-thumb-sm.jpg 640w, video/trailer-thumb.jpg 960w" sizes="(max-width: 760px) 90px, 420px" alt=""><span class="lab-tr__ring"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"/></svg></span></span><span class="lab-tr__t"><b>A sneaky peek at the game</b><small>More dev videos to come</small></span>';
    $('.hero__cta', hero).after(tr);
    const box = document.createElement('div');
    box.className = 'lab-lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Trailer');
    box.innerHTML = '<div class="lab-lb__frame"><video src="video/lab-trailer.mp4" controls playsinline preload="none"></video></div><button class="lab-lb__x" type="button" aria-label="Close"><span class="lab-burger" aria-hidden="true"><i></i><i></i><i></i></span></button>';
    document.body.append(box);
    const v = $('video', box);
    const open = () => { box.classList.add('is-open'); document.documentElement.classList.add('lab-locked'); v.currentTime = 0; v.play().catch(() => {}); $('.lab-lb__x', box).focus(); };
    const close = () => { box.classList.remove('is-open'); document.documentElement.classList.remove('lab-locked'); v.pause(); tr.focus(); };
    tr.addEventListener('click', open);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.lab-lb__x')) close(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('is-open')) close(); });
    // a bucket on a rope at the bottom of the picture: the way down
    const cue = document.createElement('a');
    cue.className = 'lab-cue'; cue.href = '#family'; cue.setAttribute('aria-label', 'Go down');
    cue.innerHTML = '<i class="lab-cue__rope"></i><i class="lab-cue__bucket"></i><span>Go down</span>';
    hero.append(cue);
    addEventListener('scroll', () => cue.classList.toggle('is-gone', scrollY > 60), { passive: true });
    if (L.hero === 'b') {
      // cross play and the links move to a slim strip along the bottom edge of the picture
      const strip = document.createElement('div'); strip.className = 'lab-strip';
      strip.append($('.hero__plat', hero), $('.hero__facts', hero));
      hero.append(strip);
    }
  }

  /* ---------- FOOT: a proper closing ---------- */
  const foot = $('.foot');
  if (L.foot && foot) {
    const soc = $$('.social', foot).map((a) => { const c = a.cloneNode(true); c.className = 'lab-medal'; c.setAttribute('aria-label', a.textContent.trim()); c.innerHTML = a.querySelector('svg').outerHTML + '<span>' + a.textContent.trim() + '</span>'; return c.outerHTML; }).join('');
    const pages = PAGES.map((p) => `<a href="${p.href}"${p.key === page ? ' aria-current="page"' : ''}>${p.name}</a>`).join('');
    foot.classList.add('lab-foot');
    foot.innerHTML = `<div class="wrap lab-foot__in">
      <div class="lab-foot__brand"><img src="img/logo.svg" alt="" width="64" height="64"><b>Woven Oath</b><p>A family goes down. Not all of it comes back.</p></div>
      <div class="lab-foot__cols">
        <nav aria-label="Footer"><h4>The site</h4>${pages}</nav>
        <div><h4>Follow the dig</h4><div class="lab-foot__soc">${soc}</div></div>
        <div class="lab-foot__play"><h4>Go down</h4><p>The demo plays in your browser, alone or with friends.</p><a class="btn" href="${PLAY}" target="_blank" rel="noopener">${playIco}Play the demo</a></div>
      </div>
      <div class="lab-foot__base"><span>Every picture on this site was made in the game's engine.</span><a href="#" class="lab-foot__top">Back to the surface<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a></div>
    </div>`;
    $('.lab-foot__top', foot).addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
  }

  /* ---------- NAV A: one gold underline that slides ----------
     It rests under the page you are on, follows the pointer along the links, slides to the link you click before
     the page changes, and on the new page slides in from where it was. */
  if (nav && L.nav === 'a' && matchMedia('(min-width: 761px)').matches) {
    const links = $('.nav__links', nav), as = $$('a', links);
    const line = document.createElement('i'); line.className = 'lab-uline'; line.setAttribute('aria-hidden', 'true');
    links.append(line); links.classList.add('has-uline');
    const cur = () => $('a[aria-current="page"]', links);
    const to = (a, snap) => {
      if (!a) { line.style.opacity = '0'; return; }
      line.style.transition = snap ? 'none' : '';
      line.style.opacity = '1';
      line.style.width = a.offsetWidth - 44 + 'px'; // the link's words, without its padding
      line.style.transform = `translateX(${a.offsetLeft + 22}px)`;
    };
    const KEY = 'lab-uline-from';
    const start = () => {
      const from = as.find((a) => a.getAttribute('href').split('?')[0] === sessionStorage.getItem(KEY));
      sessionStorage.removeItem(KEY);
      if (from && from !== cur() && !reduced) { to(from, true); line.getBoundingClientRect(); requestAnimationFrame(() => to(cur())); } else to(cur(), true);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
    addEventListener('resize', () => to(cur(), true));
    as.forEach((a) => {
      a.addEventListener('pointerenter', () => to(a)); a.addEventListener('focus', () => to(a));
      a.addEventListener('click', (e) => {
        if (a === cur() || e.metaKey || e.ctrlKey || e.shiftKey || reduced) return;
        e.preventDefault();
        const here = cur(); if (here) sessionStorage.setItem(KEY, here.getAttribute('href').split('?')[0]);
        to(a); setTimeout(() => { location.href = a.href; }, 380);
      });
    });
    links.addEventListener('pointerleave', () => to(cur()));
  }

  /* ---------- NAV D: a woven banner hangs from the bar ---------- */
  if (nav && L.nav === 'd') {
    const mark = $('.mark', nav);
    const ban = document.createElement('span'); ban.className = 'lab-banner'; ban.setAttribute('aria-hidden', 'true');
    ban.innerHTML = '<span class="lab-banner__cloth"><img src="img/logo.svg" alt=""></span>';
    mark.prepend(ban);
    const edge = document.createElement('i'); edge.className = 'lab-torn'; edge.setAttribute('aria-hidden', 'true'); nav.append(edge);
  }

  /* ---------- HERO C: everything carved ---------- */
  if (hero && L.hero === 'c') {
    const cta = $('.hero__cta', hero), trb = $('.lab-tr', hero), how = $('.btn--ghost', cta);
    // the trailer becomes the second stone; "How it plays" steps down to a quiet link under them
    const st = document.createElement('button'); st.type = 'button'; st.className = 'btn btn--ghost lab-trstone';
    st.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke="none"/></svg>Watch the trailer';
    st.addEventListener('click', () => trb.click());
    cta.append(st); how.classList.remove('btn', 'btn--ghost'); how.classList.add('lab-how');
    how.innerHTML = 'How it plays, chapter by chapter <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    cta.after(how);
    trb.classList.add('lab-hidden');
    $$('.plat[data-soon]', hero).forEach((b) => b.classList.add('lab-stone'));
    const live = $('.plat--live', hero); if (live) live.classList.add('btn');
  }

  /* ---------- SOUND: the trailer's music, only if you ask for it ---------- */
  if (hero && L.hero) {
    const snd = document.createElement('button'); snd.type = 'button'; snd.className = 'lab-snd'; snd.setAttribute('aria-pressed', 'false');
    snd.innerHTML = '<svg class="lab-snd__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path class="lab-snd__x" d="M15.5 9.5l5 5m0-5l-5 5" stroke-linecap="round"/></svg><span class="lab-snd__bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="lab-snd__t">Sound off</span>'; snd.title = 'Sound';
    hero.append(snd);
    const a = new Audio('video/lab-music.m4a'); a.loop = true; a.volume = 0; a.preload = 'none';
    let fade = 0;
    // fades where the browser allows volume changes (iPhones ignore them); turning off always stops within half a second
    let stop = 0;
    const ramp = (to) => {
      clearInterval(fade); clearTimeout(stop);
      fade = setInterval(() => { a.volume = Math.max(0, Math.min(.5, a.volume + (to > a.volume ? .03 : -.05))); if (Math.abs(a.volume - to) < .04) { a.volume = to; clearInterval(fade); if (!to) a.pause(); } }, 50);
      if (!to) stop = setTimeout(() => { clearInterval(fade); a.pause(); }, 500);
    };
    snd.addEventListener('click', () => {
      const on = snd.getAttribute('aria-pressed') !== 'true';
      snd.setAttribute('aria-pressed', String(on)); $('.lab-snd__t', snd).textContent = on ? 'Sound on' : 'Sound off';
      if (on) { a.play().then(() => ramp(.5)).catch(() => {}); } else ramp(0);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && !a.paused) { a.pause(); snd.setAttribute('aria-pressed', 'false'); $('.lab-snd__t', snd).textContent = 'Sound off'; a.volume = 0; } });
  }

  /* ---------- TALK: villagers speak on the page, in their own lines from the game ---------- */
  if (L.talk) {
    const say = (host, who, text, cls = '', you = false) => {
      if (!host) return;
      const b = document.createElement('div'); b.className = 'lab-say ' + cls + (you ? ' lab-say--you' : '');
      b.innerHTML = `<span class="lab-say__name"></span><span class="lab-say__text"></span>`;
      $('.lab-say__name', b).textContent = who; $('.lab-say__text', b).textContent = text;
      host.append(b); return b;
    };
    const all = [];
    if (page === 'home') {
      const pw = $('.premise'); if (pw && !pw.closest('section').id) pw.closest('section').id = 'premise';
      all.push(say($('.premise__words'), 'Bessa, at the inn', 'I light a lamp in the window when someone is down the well. Started with Corin. Never stopped.', 'lab-say--block'));
      all.push(say($('#ending .oc__head'), 'Bessa', 'Eat something before you go down.', 'lab-say--block lab-say--center'));
    }
    if (page === 'game') {
      const vil = $('#village .wide'); if (vil) vil.style.position = 'relative';
      all.push(say(vil, 'Tibbet Quill, at the store', 'Welcome, welcome. Mind the shelves. And the other shelves.', 'lab-say--pin', false));
      const fw = $('#fight .wide'); if (fw) fw.style.position = 'relative';
      const q = say(fw, 'You', 'Is your steel actually any good?', 'lab-say--pin lab-say--q', true);
      const r = say(fw, 'Ragna, at the forge', 'Hm. Ask the skeletons. The ones still in pieces.', 'lab-say--pin lab-say--r');
      all.push(q, r);
    }
    if ('IntersectionObserver' in window && !reduced) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const el = e.target; setTimeout(() => el.classList.add('is-said'), el.classList.contains('lab-say--r') ? 1300 : 250); io.unobserve(el); } }), { rootMargin: '0px 0px -25% 0px' });
      all.filter(Boolean).forEach((b) => io.observe(b));
    } else all.filter(Boolean).forEach((b) => b.classList.add('is-said'));
  }

  /* ================= ROUND 2 (after Jake's notes) ================= */

  /* ---------- THEME: the village in the early morning ---------- */
  // swaps the pictures both ways, so the switch in the top bar can change it without a reload
  const applyTheme = (dawn) => {
    const hv = $('#heroVideo');
    if (hv) {
      const from = dawn ? 'dusk4' : 'lab-dawn', to = dawn ? 'lab-dawn' : 'dusk4';
      if (!hv.dataset.dusk) { hv.dataset.dusk = hv.getAttribute('poster') || ''; hv.dataset.duskM = hv.dataset.posterM || ''; }
      const srcs = $$('source', hv);
      if (srcs.some((s) => s.getAttribute('src').includes(from))) {
        srcs.forEach((s) => { s.src = s.getAttribute('src').replace(from, to); });
        hv.poster = dawn ? 'video/lab-dawn.jpg' : hv.dataset.dusk;
        hv.dataset.posterM = dawn ? 'video/lab-dawn-m.jpg' : hv.dataset.duskM;
        hv.load(); hv.play?.().catch(() => {});
      }
    }
    // night pictures become the same places in daylight (and back)
    $$('img[data-night], img[src*="village-night"]').forEach((im) => {
      im.dataset.night = '1';
      const f = dawn ? 'village-night' : 'village-golden', t = dawn ? 'village-golden' : 'village-night';
      im.src = im.getAttribute('src').replace(f, t);
      if (im.srcset) im.srcset = im.getAttribute('srcset').replaceAll(f, t);
    });
    const cap = $('.hero__clock');
    if (cap && cap.firstChild && cap.firstChild.nodeType === 3) {
      if (!cap.dataset.dusk) cap.dataset.dusk = cap.firstChild.textContent;
      cap.firstChild.textContent = dawn ? 'Morning in the village' : cap.dataset.dusk;
    }
  };
  if (L.theme === 'dawn') applyTheme(true);
  addEventListener('wo-theme', (e) => applyTheme(e.detail === 'dawn'));

  /* ---------- THEME SWITCH: light / dark / system, in the top bar ---------- */
  const T = window.WO_THEME;
  if (nav && T && !T.locked) {
    const ico = {
      light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
      dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
      system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20"/></svg>',
    };
    const NAMES = { light: 'Light, the village in the morning', dark: 'Dark, the village at dusk', system: 'Match my device' };
    const sw = document.createElement('div'); sw.className = 'wo-theme'; sw.setAttribute('role', 'radiogroup'); sw.setAttribute('aria-label', 'Theme');
    sw.innerHTML = '<span class="wo-theme__thumb" aria-hidden="true"></span>' + ['light', 'dark', 'system'].map((k) => `<button type="button" role="radio" data-k="${k}" aria-label="${NAMES[k]}" title="${NAMES[k]}">${ico[k]}</button>`).join('');
    const mark = () => { const i = ['light', 'dark', 'system'].indexOf(T.pref); sw.style.setProperty('--i', i); $$('button', sw).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.k === T.pref))); };
    const ORDER = ['light', 'dark', 'system'], phone = matchMedia('(max-width: 760px)');
    // on phones only the current choice shows; tapping it steps to the next one
    $$('button', sw).forEach((b) => b.addEventListener('click', () => {
      const k = phone.matches && b.dataset.k === T.pref ? ORDER[(ORDER.indexOf(T.pref) + 1) % 3] : b.dataset.k;
      T.choose(k); mark(); if (phone.matches) $(`[data-k="${k}"]`, sw).focus();
    }));
    mark();
    const play = $('.nav__in > .btn', nav);
    (play || $('.nav__menu', nav)).before(sw);
  }

  /* ---------- HERO D / E / F: cleaner first screens ---------- */
  if (hero && /^[def]$/.test(L.hero)) {
    // the small print leaves the picture: cross play and the links ride on a slim band just under it
    const band = document.createElement('div'); band.className = 'lab-band';
    band.innerHTML = '<div class="wrap lab-band__in"></div>';
    $('.lab-band__in', band).append($('.hero__plat', hero), $('.hero__facts', hero));
    hero.after(band);
    // band D: the links get their own column, as round buttons with their names under them
    if (L.band === 'd') { const soc = document.createElement('div'); soc.className = 'lab-band__soc'; soc.append(...$$('.social', band)); $('.lab-band__in', band).append(soc); }
    const trb = $('.lab-tr', hero);
    if (L.hero === 'd') {
      // D: Play, How it plays, and the trailer on one line; nothing else on the picture
      $('.hero__cta', hero).append(trb);
    }
    if (L.hero === 'e') {
      // E: a framed trailer card sits at the right of the picture, like a painting on the wall
      trb.classList.add('lab-hidden');
      const card = document.createElement('button'); card.type = 'button'; card.className = 'lab-frame';
      card.setAttribute('aria-label', 'A sneaky peek at the game, one minute');
      card.innerHTML = '<span class="lab-frame__pic"><img src="video/trailer-thumb.jpg" srcset="video/trailer-thumb-sm.jpg 640w, video/trailer-thumb.jpg 960w" sizes="(max-width: 760px) 90px, 420px" alt=""><span class="lab-tr__ring"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"/></svg></span></span><span class="lab-frame__cap"><b>A sneaky peek at the game</b><small>More dev videos to come</small></span><i class="lab-frame__c lab-frame__c--tl"></i><i class="lab-frame__c lab-frame__c--tr"></i><i class="lab-frame__c lab-frame__c--bl"></i><i class="lab-frame__c lab-frame__c--br"></i>';
      card.addEventListener('click', () => trb.click());
      hero.append(card);
    }
    if (L.hero === 'f') {
      // F: everything centred under the woven knot; the trailer is a quiet ring under the two stones
      const knot = document.createElement('img'); knot.src = 'img/logo.svg'; knot.alt = ''; knot.className = 'lab-knot';
      $('.hero__title', hero).before(knot);
      trb.classList.add('lab-ringlink');
    }
  }

  /* ---------- FX C: amber flecks drifting up BEHIND the page content, half as many as B ---------- */
  if (L.fx === 'c' && !reduced) {
    const em = document.createElement('div'); em.className = 'lab-embers lab-flecks'; em.setAttribute('aria-hidden', 'true');
    let h = '';
    for (let i = 0; i < 8; i++) {
      const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
      h += `<i style="left:${(6 + r(1) * 88).toFixed(1)}%;--d:${(14 + r(2) * 10).toFixed(1)}s;--w:${(-r(3) * 24).toFixed(1)}s;--s:${(1.6 + r(4) * 1.4).toFixed(1)}px;--x:${(r(5) * 70 - 35).toFixed(0)}px"></i>`;
    }
    em.innerHTML = h; document.body.prepend(em);
    document.documentElement.classList.add('lab-behind');
  }

  /* ---------- END: the game page's last screen ---------- */
  const well = page === 'game' && $('main > .well');
  if (well && L.end === 'a') {
    // A: into the well. The square from above; as you scroll the rope pays out and the bucket goes down the well.
    const dawn = L.theme === 'dawn';
    const end = document.createElement('section'); end.className = 'lab-end';
    end.innerHTML = `<div class="lab-end__words wrap"><span class="place">Somebody has to go down</span><h2 class="h-xl">Your turn to go down.</h2>
        <p class="lede">The demo runs in your browser. Bring a friend.</p>
        <div class="lab-end__cta"><a class="btn" href="${PLAY}" target="_blank" rel="noopener">${playIco}Play the demo</a><a class="lab-how" href="roadmap.html">See the road map <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div></div>
      <div class="lab-end__stage"><div class="lab-end__pic"><img src="img/lab-end-${dawn ? 'dawn' : 'night'}.jpg" srcset="img/lab-end-${dawn ? 'dawn' : 'night'}-sm.jpg 800w, img/lab-end-${dawn ? 'dawn' : 'night'}.jpg 1600w" sizes="100vw" alt="The village square from above, the well in the middle"></div>
      <i class="lab-end__rope" aria-hidden="true"></i><i class="lab-end__bucket" aria-hidden="true"></i></div>`;
    well.replaceWith(end);
    const stage = $('.lab-end__stage', end), pic = $('.lab-end__pic img', end), rope = $('.lab-end__rope', end), bucket = $('.lab-end__bucket', end);
    const WX = .468, WY = .5; // the well, as a share of the picture
    const run = () => {
      const r = stage.getBoundingClientRect(), H = innerHeight;
      // 0 when the picture's top reaches the bottom of the screen, 1 when the picture sits in the middle
      const k = Math.min(1, Math.max(0, (H - r.top) / (H / 2 + r.height / 2)));
      // where the well lands on screen with object-fit: cover
      const iw = pic.naturalWidth || 1600, ih = pic.naturalHeight || 900, s = Math.max(r.width / iw, r.height / ih);
      const wx = r.width / 2 + (WX - .5) * iw * s, wy = r.height / 2 + (WY - .5) * ih * s;
      const z = 1 + (reduced ? 0 : k * .16);
      pic.style.transformOrigin = `${wx}px ${wy}px`; pic.style.transform = `scale(${z})`;
      const e = k * k * (3 - 2 * k), drop = (wy - 34) * e;
      rope.style.left = bucket.style.left = wx + 'px'; rope.style.height = Math.max(0, drop) + 'px'; bucket.style.transform = `translate(-50%, ${drop}px)`;
      end.classList.toggle('is-down', k > .97);
    };
    addEventListener('scroll', run, { passive: true }); addEventListener('resize', run); pic.addEventListener('load', run); run();
  }
  if (well && L.end === 'b') {
    // B: the same ending as the home page, the family at the edge of the well
    const RACES = [['gnome', 'Gnome', 62], ['tree', 'Tree Folk', 92], ['dwarf', 'Dwarf', 80], ['orc', 'Orc', 96], ['human', 'Human', 90], ['elf', 'Elf', 94], ['halfling', 'Halfling', 64], ['revenant', 'Revenant', 90]];
    const oc = document.createElement('section'); oc.className = 'oc lab-oc';
    oc.innerHTML = `<div class="oc__glow" aria-hidden="true"></div><div class="oc__head"><span class="place">Somebody has to go down</span><h2>Your turn.</h2>
      <p class="lede">The demo runs in your browser. Bring a friend.</p><a class="btn" href="${PLAY}" target="_blank" rel="noopener">${playIco}Play the demo</a></div>
      <div class="oc__line">${RACES.map(([k, n, hh]) => `<div class="oc__hero" style="--h:${hh}%"><img decoding="async" loading="lazy" src="img/heroes/${k}.webp" alt="${n} hero"><span>${n}</span></div>`).join('')}</div>`;
    well.replaceWith(oc);
    // phones can't hover: whoever stands in the middle of the screen steps into the light
    if (!matchMedia('(hover: hover)').matches) {
      const hs = $$('.oc__hero', oc).filter((h) => !h.querySelector('img[src*="tree"]')); let i = 0; // Tree Folk stay in the background
      setInterval(() => { hs.forEach((h, j) => h.classList.toggle('is-lit', j === i)); i = (i + 1) % hs.length; }, 1400);
    }
  }

  /* the family line on phones swipes sideways: start it centred */
  if (matchMedia('(max-width: 760px)').matches) {
    const centre = () => $$('.oc__line').forEach((l) => { l.scrollLeft = (l.scrollWidth - l.clientWidth) / 2; });
    addEventListener('load', centre); setTimeout(centre, 300);
  }

  /* ---------- FOOT B: the closing footer with proper social buttons ---------- */
  if (foot && L.foot === 'b') {
    const SOC = {
      Instagram: ['@woven.oath'],
      YouTube: ['@WovenOath'],
      'Fan wiki': ['wovenoath.fandom.com'],
    };
    const tiles = $$('.lab-medal', foot).map((m) => {
      const name = m.textContent.trim(), [handle] = SOC[name] || [''];
      return `<a class="lab-soc" href="${m.href}" target="_blank" rel="noopener"><span class="lab-soc__ico">${m.querySelector('svg').outerHTML}</span><span class="lab-soc__t"><b>${name}</b><small>${handle}</small></span><svg class="lab-soc__go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>`;
    }).join('');
    $('.lab-foot__soc', foot).outerHTML = `<div class="lab-socs">${tiles}</div>`;
    foot.classList.add('lab-foot--b');
  }
})();
