/* Road map page: the key features only, picked from the Undercroft Hub's road map research. */
(() => {
  const I = (title, text) => ({ title, text });
  const STAGES = [
    {
      key: 'now', name: 'Now', depth: 'Floor 1', color: 'var(--ember)',
      title: 'Nobody gets lost',
      theme: 'People in the world show you the way, not pop-ups. And the first trip home pays off.',
      items: [
        I('The world talks', 'Every hint comes from your hero or a villager, never a pop-up.'),
        I("The hero's scribbled notepad", "A to-do page in your hero's own handwriting, crossed off as you go."),
        I('Selling with a purpose', 'Villagers ask for particular finds, and a full bag pays.'),
      ],
    },
    {
      key: 'next', name: 'Next', depth: 'Floor 2', color: 'var(--gold)',
      title: 'Things worth handing down',
      theme: 'Gear with your mark on it, and more reasons to go deeper.',
      items: [
        I('Make your own gear', 'Smithing and tailoring as real crafts.'),
        I('Heirlooms with a history', 'Made things remember everyone who carried and mended them.'),
        I('Seven more monsters', 'From cave spiders to an ogre.'),
        I('Rest rooms below', 'Old inns and halls in the dungeon, somewhere safe to rest.'),
      ],
    },
    {
      key: 'later', name: 'Later', depth: 'Floor 3 and below', color: 'var(--stone)',
      title: 'The wider world',
      theme: 'Bigger things, once the loop is settled.',
      items: [
        I('Your own dungeon creator', 'Build levels with the game\'s own tools and share them.'),
        I('Your own house', 'A home for your finds and your family.'),
        I('Farming and cooking', 'Grow it, cook it, take it down with you.'),
        I('A shared village', 'One village where every family meets.'),
      ],
    },
  ];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // Now / Next / Later
  const host = document.getElementById('stages');
  STAGES.forEach((st) => {
    const sec = el('section', 'stage');
    sec.id = st.key;
    sec.style.setProperty('--c', st.color);
    sec.dataset.depth = st.depth;
    sec.dataset.sub = st.name;
    const mark = el('span', 'stage__mark'); mark.setAttribute('aria-hidden', 'true');
    sec.append(mark, el('span', 'stage__depth', `${st.name}, ${st.depth.toLowerCase()}`));
    sec.append(el('h2', 'h-l', st.title), el('p', 'stage__theme', st.theme));
    const grid = el('div', 'items');
    st.items.forEach((it) => {
      const card = el('article', 'item');
      card.append(el('h4', '', it.title), el('p', '', it.text));
      grid.append(card);
    });
    sec.append(grid);
    host.append(sec);
  });

  // Shipped: every x.y.0 release from the game's changelog, newest first
  const sh = document.getElementById('shipped');
  [...window.UC.releases].reverse().forEach((r) => {
    const d = el('div', '');
    d.id = `v${r.v}`;
    d.append(el('small', '', `Version ${r.v}`), el('b', '', r.title), el('span', '', r.key));
    sh.append(d);
  });
  const more = document.getElementById('shippedMore');
  more?.addEventListener('click', () => {
    sh.classList.toggle('is-all');
    /* change only the words: the button may hold a drawn stone (see site.js) */
    const box = more.querySelector('.st-t') || more;
    const words = [...box.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()) || box;
    words.textContent = sh.classList.contains('is-all') ? 'Show fewer' : `Show all ${window.UC.releases.length}`;
  });
  if (location.hash.startsWith('#v')) sh.classList.add('is-all');
})();
