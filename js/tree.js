/* The family tree on the home page: a chalk drawing on a slate that grows as you scroll, one generation per
   screen. Each new hero shows what came down to them (two skills kept whole, the rest dropped back, blood) and
   what they made of their own life (skills, perks, scars, how they fell). The Hales are an example family. */
(() => {
  const root = document.getElementById('ftree');
  if (!root) return;

  const SK = ['Blade', 'Block', 'Dodge', 'Archery', 'Blunt', 'Stealth', 'Smithing', 'Alchemy'];
  const RACE = { human: 'Human', elf: 'Elf', dwarf: 'Dwarf', halfling: 'Halfling', orc: 'Orc', gnome: 'Gnome', tree: 'Tree Folk', revenant: 'Revenant' };

  // The main line, bottom to top, in a 600 x 800 drawing. p = partner side (1 right, -1 left).
  const G = [
    { name: 'Aldric', race: 'human', x: 300, y: 690, p: 1, partner: ['Bessa', 'halfling'],
      born: [20, 15, 15, 10, 10, 5, 10, 5], end: [62, 44, 30, 12, 10, 8, 15, 6],
      from: [], life: [['perk', 'Keen edge'], ['mark', 'A limp']], fell: 'Fell on floor 6, to a skeleton.' },
    { name: 'Wren', race: 'halfling', x: 268, y: 548, p: -1, partner: ['Lio', 'elf'], kept: ['Blade', 'Dodge'],
      end: [70, 30, 58, 55, 14, 22, 10, 8],
      from: [], life: [['perk', 'Light grip'], ['mark', 'Weak eyes']], fell: 'Fell on floor 8, to a bat at the eyes.' },
    { name: 'Thorne', race: 'elf', x: 318, y: 410, p: 1, partner: ['Ragna', 'orc'], kept: ['Blade', 'Archery'],
      sib: { name: 'Maeve', race: 'halfling', rel: 'sister', x: 128, y: 420, b: [[290, 492], [236, 474], [180, 456], [140, 428]] },
      end: [74, 40, 30, 60, 52, 10, 64, 12],
      from: [], life: [['blood', 'Runs hot'], ['mark', 'Brittle bones']], fell: 'Fell on floor 9, in the lava rooms.' },
    { name: 'Isla', race: 'orc', x: 285, y: 272, p: -1, partner: ['Hedda', 'dwarf'], kept: ['Smithing', 'Blunt'],
      end: [40, 26, 62, 30, 58, 66, 70, 20],
      from: [['blood', 'Runs hot']], life: [['blood', 'Runs hot, stronger'], ['mark', 'Weak stomach']], fell: 'Fell on floor 11, to a slime.' },
    { name: 'Bram', race: 'dwarf', x: 308, y: 136, p: 1, partner: null, kept: ['Stealth', 'Smithing'],
      sib: { name: 'Pip', race: 'orc', rel: 'brother', x: 476, y: 176, b: [[296, 210], [360, 204], [420, 198], [468, 178]] },
      end: [66, 48, 40, 22, 30, 72, 78, 24],
      from: [['blood', 'Runs hot']], life: [['perk', 'Keen edge']], fell: 'Still going down the well.' },
  ];
  G.forEach((g, i) => { if (i) g.born = G[i - 1].end.map((v, k) => (g.kept.includes(SK[k]) ? v : Math.round(v / 2))); });
  const N = G.length;

  // Branches as cubic curves [p0, c1, c2, p1] with a width at each end. TRUNK[i] grows up to hero i.
  const TRUNK = [null,
    { b: [[300, 742], [300, 650], [266, 612], [268, 548]], w: [54, 37] },
    { b: [[268, 548], [270, 486], [318, 470], [318, 410]], w: [37, 27] },
    { b: [[318, 410], [318, 350], [284, 334], [285, 272]], w: [27, 19] },
    { b: [[285, 272], [286, 214], [308, 196], [308, 136]], w: [19, 12] },
  ];
  const ROOTS = [
    [[[300, 736], [270, 746], [236, 778], [168, 786]], [22, 2]], [[[300, 736], [334, 748], [370, 776], [444, 790]], [22, 2]],
    [[[294, 742], [276, 770], [284, 786], [248, 806]], [16, 2]], [[[306, 742], [324, 768], [316, 790], [352, 806]], [16, 2]],
    [[[298, 738], [250, 738], [214, 754], [118, 752]], [12, 1.5]], [[[302, 738], [352, 738], [404, 758], [498, 752]], [12, 1.5]],
    [[[226, 772], [210, 782], [200, 796], [184, 806]], [5, 1]], [[[386, 774], [400, 786], [410, 798], [428, 808]], [5, 1]],
    [[[170, 752], [150, 760], [138, 770], [122, 774]], [4, 1]],
  ];
  const CROWN = [
    [[[308, 136], [304, 98], [282, 70], [258, 36]], [9, 2]], [[[308, 136], [314, 98], [340, 78], [368, 50]], [9, 2]],
    [[[308, 136], [309, 104], [308, 74], [312, 24]], [8, 2]],
  ];

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
  const sv = (t, attrs, parent) => { const e = document.createElementNS(NS, t); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const f1 = (n) => n.toFixed(1);

  // A hand's wobble: two slow waves with random phase, so a line drifts the way a real stroke does.
  const wob = (amp) => { const a = rnd() * 6.3, b = rnd() * 6.3, f = 0.25 + rnd() * 0.2; return (k) => amp * (Math.sin(k * f + a) + 0.45 * Math.sin(k * f * 2.7 + b)); };
  const bez = ([p0, c1, c2, p1], t) => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    const x = a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0], y = a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1];
    const dx = 3 * u * u * (c1[0] - p0[0]) + 6 * u * t * (c2[0] - c1[0]) + 3 * t * t * (p1[0] - c2[0]);
    const dy = 3 * u * u * (c1[1] - p0[1]) + 6 * u * t * (c2[1] - c1[1]) + 3 * t * t * (p1[1] - c2[1]);
    const l = Math.hypot(dx, dy) || 1;
    return { x, y, tx: dx / l, ty: dy / l, nx: -dy / l, ny: dx / l };
  };
  const line = (pts) => 'M' + pts.map((p) => `${f1(p[0] + rnd() * 0.9 - 0.45)} ${f1(p[1] + rnd() * 0.9 - 0.45)}`).join(' L');

  const stage = root.querySelector('.ftree__stage');

  // Paper and pencil grain come from --ft-grain in the CSS: an SVG noise image, no canvas (some browsers block canvas reads).

  const svg = sv('svg', { viewBox: '0 0 600 800', 'aria-hidden': 'true', class: 'ft-draw' });
  const top = sv('svg', { viewBox: '0 0 600 800', 'aria-hidden': 'true', class: 'ft-top' });
  sv('defs', {}, top).innerHTML = '<filter id="ftGray"><feColorMatrix type="saturate" values="0.25"/></filter>';
  sv('path', { d: 'M40 774 C 180 760, 420 762, 566 776', class: 'ft-ground' }, svg);

  const wood = sv('g', {}, svg);
  const leafG = sv('g', {}, svg);
  const tieG = sv('g', {}, svg);
  const ringG = sv('g', {}, svg);
  const picG = sv('g', {}, top);
  const textG = sv('g', {}, top);

  // Every drawn thing registers a setter; the scroll position drives them all.
  const parts = [];
  const reveal = (paths) => (v) => paths.forEach((p) => { p.style.strokeDashoffset = 1 - v; });

  // A branch: two sketchy outlines per side (one overshoots like a quick stroke), hatching on the shaded side,
  // and long bark strokes down the middle. Each is one path, so dash offset grows it from base to tip.
  function branch(b, [w0, w1], cls) {
    const n = 46, S = [...Array(n + 1)].map((_, k) => bez(b, k / n));
    const wAt = (k) => w0 + (w1 - w0) * (k / n);
    const g = sv('g', { class: `ft-br ${cls || ''}` }, wood);
    const paths = [];
    [-1, 1].forEach((side) => [0, 1].forEach((pass) => {
      const j = wob(pass ? 1.6 : 0.9), lean = pass ? 0.06 : 0;
      const pts = S.map((q, k) => { const o = side * (wAt(k) / 2) * (1 - lean) + j(k); return [q.x + q.nx * o, q.y + q.ny * o]; });
      if (!pass && w1 > 4) { const e = S[n]; pts.push([e.x + e.tx * 4 + e.nx * side * 1.5, e.y + e.ty * 4 + e.ny * side * 1.5]); }
      paths.push(sv('path', { d: line(pts), class: pass ? 'ft-o2' : 'ft-o1', pathLength: 1 }, g));
    }));
    if (w0 > 5) {
      let h = '';
      for (let k = 1; k < n; k += 1) {
        const q = S[k], w = wAt(k), a = 0.06 + rnd() * 0.08, z = 0.42 + rnd() * 0.08, back = 3 + rnd() * 3;
        h += `M${f1(q.x + q.nx * w * a)} ${f1(q.y + q.ny * w * a)} L${f1(q.x + q.nx * w * z - q.tx * back)} ${f1(q.y + q.ny * w * z - q.ty * back)} `;
        if (w > 14 && k % 2) h += `M${f1(q.x + q.nx * w * 0.2)} ${f1(q.y + q.ny * w * 0.2)} L${f1(q.x + q.nx * w * 0.47 - q.tx * 7)} ${f1(q.y + q.ny * w * 0.47 - q.ty * 7)} `;
      }
      paths.push(sv('path', { d: h, class: 'ft-hatch', pathLength: 1 }, g));
      let bk = '';
      for (let r = 0; r < Math.round(w0 / 6); r++) {
        const off = rnd() * 0.7 - 0.45, k0 = Math.floor(rnd() * (n - 10)), len = 4 + Math.floor(rnd() * 8);
        const pts = [];
        for (let k = k0; k <= Math.min(n, k0 + len); k++) { const q = S[k], o = off * wAt(k) / 2; pts.push([q.x + q.nx * o, q.y + q.ny * o]); }
        bk += line(pts) + ' ';
      }
      paths.push(sv('path', { d: bk, class: 'ft-bark', pathLength: 1 }, g));
    }
    return reveal(paths);
  }

  // A leaf: a quick almond outline with a midrib, in coloured chalk.
  const leaves = [];
  function leafCluster(x, y, n, spread, from, to, gen) {
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2, r = spread * (0.5 + rnd() * 0.65), s = 0.8 + rnd() * 0.6;
      const lx = x + Math.cos(a) * r, ly = y + Math.sin(a) * r * 0.8, rot = (a * 180) / Math.PI + rnd() * 60 - 30;
      const L = 20 * s, Wd = 7 * s, j = () => rnd() * 1.6 - 0.8;
      const d = `M0 0 C ${f1(L * 0.3)} ${f1(-Wd + j())}, ${f1(L * 0.75)} ${f1(-Wd * 0.8 + j())}, ${f1(L)} ${f1(j())} C ${f1(L * 0.7)} ${f1(Wd * 0.9 + j())}, ${f1(L * 0.3)} ${f1(Wd + j())}, ${f1(-1)} ${f1(0.6)} M1 0 L${f1(L * 0.85)} ${f1(j() * 0.6)}`;
      const p = sv('path', { d, class: `ft-leaf c${k % 3}`, transform: `translate(${f1(lx)} ${f1(ly)}) rotate(${f1(rot)})` }, leafG);
      leaves.push({ p, gen, th: from + (to - from) * (k / n) });
    }
  }

  // A ring drawn by hand: two loose loops that never quite close.
  function ring(x, y, r, cls) {
    const g = sv('g', { class: `ft-ring ${cls}` }, ringG), paths = [];
    [0, 1].forEach((pass) => {
      const j = wob(pass ? 2.2 : 1.2), start = rnd() * 6.3, span = Math.PI * 2 * (pass ? 0.92 : 1.06), pts = [];
      for (let k = 0; k <= 60; k++) { const a = start + span * (k / 60), rr = r + j(k) + pass * 2.5; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      paths.push(sv('path', { d: line(pts), class: pass ? 'ft-r2' : 'ft-r1', pathLength: 1 }, g));
    });
    return { g, set: reveal(paths) };
  }
  let clipN = 0;
  function portrait(x, y, r, race) {
    const id = `ftClip${clipN++}`;
    sv('clipPath', { id }, top).append(sv('circle', { cx: x, cy: y, r: r - 4 }));
    const g = sv('g', { class: 'ft-pic' }, picG);
    sv('circle', { cx: x, cy: y, r: r - 4, class: 'ft-pic__bg' }, g);
    sv('image', { href: `img/heroes/${race}.webp`, x: x - r * 0.95, y: y - r * 1.05, width: r * 1.9, height: r * 2.1, 'clip-path': `url(#${id})`, preserveAspectRatio: 'xMidYMax meet' }, g);
    return g;
  }
  function label(x, y, main, sub, cls, anchor = 'middle') {
    const t = sv('text', { x, y, class: `ft-txt ${cls}`, 'text-anchor': anchor }, textG);
    t.textContent = main;
    if (sub) { const s = sv('tspan', { x, dy: '1.05em', class: 'ft-sub' }, t); s.textContent = sub; }
    return t;
  }
  const op = (e, v) => { e.style.opacity = v; };

  // Build the drawing. Each part says when, in scroll terms, it appears.
  const roots = ROOTS.map(([b, w]) => branch(b, w, 'ft-root'));
  parts.push((p) => roots.forEach((f, k) => f(seg(p, 0.02 + k * 0.03, 0.3 + k * 0.03))));
  G.forEach((g, i) => {
    const R = 38;
    if (i) { const f = branch(TRUNK[i].b, TRUNK[i].w); parts.push((p) => f(seg(p - i, 0, 0.32))); }
    if (g.sib) { const f = branch(g.sib.b, [9, 4], 'ft-side'); parts.push((p) => f(seg(p - i, 0.2, 0.48))); }
    leafCluster(g.x, g.y, i ? 15 : 7, 70, 0.4, 0.75, i);
    if (g.sib) leafCluster(g.sib.x, g.sib.y, 9, 48, 0.5, 0.75, i);
    const rg = ring(g.x, g.y, R, 'ft-main'), pic = portrait(g.x, g.y, R, g.race), tx = label(g.x - g.p * (R + 14), g.y - 2, g.name, `gen ${i + 1}`, 'ft-main', g.p > 0 ? 'end' : 'start');
    parts.push((p) => { const w = p - i; rg.set(seg(w, 0.28, 0.44)); op(pic, seg(w, 0.34, 0.46)); op(tx, seg(w, 0.4, 0.5)); rg.g.classList.toggle('now', w >= 0.3 && w < 1); const past = w >= 1; if (pic.classList.contains('past') !== past) { pic.classList.toggle('past', past); if (past) pic.setAttribute('filter', 'url(#ftGray)'); else pic.removeAttribute('filter'); } });
    if (g.sib) {
      const s = g.sib, sr = ring(s.x, s.y, 29, 'ft-sib'), sp = portrait(s.x, s.y, 29, s.race), st = label(s.x, s.y + 29 + 22, s.name, s.rel, 'ft-small');
      parts.push((p) => { const w = p - i; sr.set(seg(w, 0.45, 0.58)); op(sp, seg(w, 0.5, 0.6)); op(st, seg(w, 0.52, 0.62)); });
    }
    if (g.partner) {
      const px = g.x + g.p * 100, j = wob(1);
      const tie = sv('path', { d: line([...Array(11)].map((_, k) => [g.x + g.p * (R + 2) + (px - g.x - g.p * (R + 2) - g.p * 30) * (k / 10), g.y + j(k)])), class: 'ft-tie', pathLength: 1 }, tieG);
      const pr = ring(px, g.y, 28, 'ft-partner'), pp = portrait(px, g.y, 28, g.partner[1]), pt = label(px, g.y + 28 + 22, g.partner[0], '', 'ft-small');
      const ts = reveal([tie]);
      parts.push((p) => { const w = p - i; ts(seg(w, 0.68, 0.76)); pr.set(seg(w, 0.72, 0.82)); op(pp, seg(w, 0.76, 0.84)); op(pt, seg(w, 0.78, 0.86)); });
    }
  });
  const crown = CROWN.map(([b, w]) => branch(b, w, 'ft-side'));
  [[258, 36], [368, 50], [312, 24]].forEach(([x, y]) => leafCluster(x, y, 10, 34, 0.8, 0.98, N - 1));
  parts.push((p) => crown.forEach((f) => f(seg(p - (N - 1), 0.62, 0.9))));
  parts.push((p) => leaves.forEach((l) => { op(l.p, seg(p - l.gen, l.th, l.th + 0.06)); l.p.classList.toggle('past', p - l.gen >= 1.05); }));
  stage.append(svg, top);

  // The panel.
  const P = (q) => root.querySelector(q);
  const bars = P('.ft-bars');
  const B = SK.map((s) => { const b = el('div', 'ft-bar'); const t = el('div', 'ft-bar__t'); const f = el('div', 'ft-bar__f'); t.append(f); const v = el('b', '', '0'); const tag = el('i'); b.append(el('span', '', s), t, v, tag); bars.append(b); return { b, f, v, tag }; });
  const lives = [...root.querySelectorAll('.ft-lives i')];
  const chip = ([kind, text]) => { const c = el('span', `ft-chip ft-chip--${kind}`); c.append(el('small', '', kind === 'perk' ? 'Perk' : kind === 'blood' ? 'Blood' : kind === 'kept' ? 'Kept whole' : 'Scar'), document.createTextNode(text)); return c; };
  const dots = P('.ft-dots');
  const D = G.map((g, i) => { const b = el('button', '', String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', `Generation ${i + 1}, ${g.name}`); dots.append(b); return b; });

  let shown = -1;
  const phase = P('.ft-phase');
  function panel(i, t) {
    const g = G[i], last = i === N - 1;
    if (i !== shown) {
      shown = i;
      P('.ft-gn').textContent = i === 0 ? 'Generation 1, you' : `Generation ${i + 1}`;
      P('.ft-name').textContent = `${g.name} Hale, ${RACE[g.race]}`;
      P('.ft-fell').textContent = g.fell;
      P('.ft-from').replaceChildren(...(i === 0 ? [el('span', 'ft-first', 'The first of the line')] : [...g.kept.map((k) => chip(['kept', k])), ...g.from.map(chip)]));
      P('.ft-life').replaceChildren(...g.life.map(chip));
      B.forEach(({ b, tag }, k) => { const kept = i > 0 && g.kept.includes(SK[k]); b.classList.toggle('kept', kept); tag.textContent = i === 0 ? '' : kept ? 'Kept' : 'Dropped'; });
      D.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    }
    [...P('.ft-from').children].forEach((c, k) => c.classList.toggle('in', t > 0.02 + k * 0.05));
    const k = seg(t, 0.2, 0.62), e = k * k * (3 - 2 * k);
    root.classList.toggle('ft-born', e < 0.5);
    const ph = e < 0.5 ? (i === 0 ? 'Born with' : `Born with, from ${G[i - 1].name}`) : last ? 'Now' : 'By the end of their life';
    if (phase.textContent !== ph) phase.textContent = ph;
    // bars fill with a clip (no layout while scrolling); numbers change only when they change
    B.forEach((bar, j) => { const x = g.born[j] + (g.end[j] - g.born[j]) * e, n = String(Math.round(x)); bar.f.style.clipPath = `inset(0 ${(100 - x).toFixed(2)}% 0 0)`; if (bar.n !== n) { bar.n = n; bar.v.textContent = n; } });
    [...P('.ft-life').children].forEach((c, j) => c.classList.toggle('in', t > 0.55 + j * 0.1));
    const marks = g.life.filter((c) => c[0] === 'mark').length, end = !last && t > 0.86;
    lives.forEach((l, j) => l.classList.toggle('out', end || (j < marks && t > 0.6 + j * 0.1)));
    P('.ft-fell').classList.toggle('in', t > 0.86);
  }

  // The view starts close on the roots and pulls back as the tree grows, so each stage fills the slate.
  const view = (p) => {
    const k = clamp(p / (N - 0.4)), e = k * k * (3 - 2 * k), H = 390 + (826 - 390) * e, W = H * 0.75;
    const vb = `${f1(300 - W / 2)} ${f1(814 - H)} ${f1(W)} ${f1(H)}`;
    svg.setAttribute('viewBox', vb); top.setAttribute('viewBox', vb);
  };
  const draw = (p) => { view(p); parts.forEach((f) => f(p)); };

  const cover = P('.ft-cover'), back = P('.ft-cover__back'), shR = P('.ft-shade--r'), shL = P('.ft-shade--l');
  const sticky = P('.ftree__sticky'), board = P('.ftree__board');
  const wide = matchMedia('(min-width: 901px)');

  if (reduce) {
    root.classList.add('ft-still');
    cover.classList.add('is-open');
    draw(N);
    D.forEach((d, i) => { d.onclick = () => panel(i, 1); });
    panel(N - 1, 1);
    return;
  }

  // The book opens over the first screen of scroll: the cover swings on the spine, and on wide screens the closed
  // book sits centred (only its right half shows) and slides over as it opens.
  const OPEN = [0.6, 1.45];
  function open(o) {
    if (o >= 1) {
      cover.classList.add('is-open');
      sticky.style.transform = ''; sticky.style.clipPath = '';
      shR.style.opacity = shL.style.opacity = 0;
      return;
    }
    cover.classList.remove('is-open');
    const e = o * o * (3 - 2 * o), th = 180 * e, rad = (th * Math.PI) / 180, lift = Math.sin(rad);
    cover.style.transform = `perspective(2600px) rotateY(${(-th).toFixed(2)}deg)`;
    back.style.opacity = 1 - seg(o, 0.9, 1);
    if (wide.matches) {
      const W = board.offsetWidth, spine = board.offsetLeft + W / 2;
      const reach = Math.max(0, -Math.cos(rad)) * (W / 2) * 1.3;
      sticky.style.transform = `translateX(${(-(W / 4) * (1 - e)).toFixed(1)}px)`;
      sticky.style.clipPath = `inset(0 0 0 ${Math.max(0, spine - reach - (reach > 0 ? 30 : 0)).toFixed(1)}px)`;
      cover.style.opacity = '';
      shR.style.opacity = th < 90 ? (lift * 0.7).toFixed(3) : 0;
      shL.style.opacity = th >= 90 ? (lift * 0.55).toFixed(3) : 0;
    } else {
      sticky.style.transform = ''; sticky.style.clipPath = '';
      cover.style.opacity = 1 - seg(th, 100, 150);
      shR.style.opacity = (lift * 0.6 * (th < 120 ? 1 : 0)).toFixed(3);
    }
  }

  // Scroll: the section is tall; the book sticks. First the cover opens, then p runs 0..N, one generation per screen.
  // On phones each generation takes half a screen of scroll (the section is shorter to match, see .ftree in the CSS).
  const step = () => (wide.matches ? 1 : 0.5);
  const raw = () => (innerHeight * 0.55 - root.getBoundingClientRect().top) / (innerHeight * step());
  let raf = 0;
  const tick = () => {
    raf = 0;
    const r = raw(), p = Math.max(0, Math.min(N, r - OPEN[1]));
    open(seg(r, OPEN[0], OPEN[1]));
    draw(p);
    let a = 0;
    for (let i = 0; i < N; i++) if (p - i >= 0.3) a = i;
    panel(a, seg(p - a, 0.3, 1));
  };
  // only while the book is near the screen: far away there is nothing to draw
  let near = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !raf) raf = requestAnimationFrame(tick); }, { rootMargin: '60% 0px' }).observe(root);
  addEventListener('scroll', () => { if (near && !raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener('resize', tick);
  D.forEach((d, i) => { d.onclick = () => scrollTo({ top: root.getBoundingClientRect().top + scrollY + ((i + 0.9 + OPEN[1]) * step() - 0.55) * innerHeight, behavior: 'smooth' }); });
  tick();
})();
