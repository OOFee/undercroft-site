/* Road map page. Items come from the Undercroft Hub's road map research (82 items, 2 December), rewritten for
   players. Status words: designed = worked out on paper, idea = wanted but not designed, deciding = an open question. */
(() => {
  const AREAS = {
    guide: 'Finding your way',
    loop: 'The loop',
    fight: 'Fighting',
    beasts: 'Monsters',
    gear: 'Gear and crafting',
    family: 'Family',
    body: 'The body',
    village: 'Village',
    friends: 'Friends',
    build: 'Building',
  };
  const STATUS = { designed: ['Designed', 'tag--designed'], idea: ['Idea', 'tag--idea'], deciding: ['Still deciding', 'tag--deciding'] };
  const SIZE = { S: [1, 'Small job'], M: [2, 'Medium job'], L: [3, 'Big job'] };
  const I = (area, status, size, title, text) => ({ area, status, size, title, text });

  const STAGES = [
    {
      key: 'now', name: 'Now', depth: 'Floor 1', color: 'var(--ember)',
      title: 'Nobody gets lost',
      theme: 'At the playtest, people got lost in the tutorial and wanted button hints. The answer is not pop-ups: it is people and the world showing you the way, then making the first trip home pay off.',
      items: [
        I('guide', 'designed', 'M', 'The world talks, not pop-ups', 'Every hint, warning and prompt turned into something your hero says or does, or something a villager tells you.'),
        I('guide', 'idea', 'M', "The hero's scribbled notepad", "A to-do page in your hero's own handwriting (buy the rug, put it in the bag, buy a sword), crossed off as you go."),
        I('guide', 'idea', 'M', 'Mum and the smith call you back', 'Wander off course and someone notices: Ragna at the smithy door, Mum on the lane.'),
        I('guide', 'idea', 'S', 'The way back to the shop', 'After the sewer, the smithy is lit and smoking, Ragna waves, and your hero thinks out loud if you walk away.'),
        I('guide', 'idea', 'S', 'Speech you cannot miss', 'Important lines come back as a thought when you stand still, and people act them out.'),
        I('guide', 'idea', 'S', 'Touch it again and it hurts', '"I don\'t think I should touch that right now." Try again, and it might.'),
        I('loop', 'idea', 'M', 'Selling with a purpose', 'Villagers ask for particular finds, prices react, and coming home with a full bag pays.'),
        I('build', 'designed', 'M', 'Keys, levers and breakable walls below', 'They already work in the room editor. Next they turn up in the real dungeon.'),
      ],
    },
    {
      key: 'next', name: 'Next', depth: 'Floor 2', color: 'var(--gold)',
      title: 'Things worth handing down',
      theme: 'Each of these feeds a step of the loop and ties it to the family: gear with your mark on it, a craft that runs in the blood, and more reasons to go deeper.',
      items: [
        I('gear', 'designed', 'M', "Repair three ways, and the maker's mark", "Mend at a family smith, with a friend who smiths, or pay the town smith. A stranger's repair rubs off your family's mark."),
        I('gear', 'designed', 'L', 'Make your own gear', 'Smithing and tailoring as real crafts: weapons and armour from salvage, and better parts make better kit.'),
        I('gear', 'designed', 'L', 'Heirlooms with a history', "Made things carry a maker's mark and remember everyone who made, carried and mended them."),
        I('family', 'designed', 'M', 'Craft blood', "A child takes a parent's best craft as a rank, from Apprentice to Legend, and learns it faster."),
        I('gear', 'designed', 'L', 'Rusty to legendary', 'Power tiers for every weapon style, and more weapons: daggers, axes, hammers, maces, spears and shields.'),
        I('beasts', 'designed', 'L', 'Seven more monsters', 'Cave spider, skeleton archer, goblin, zombie, ghost, mimic, and an ogre.'),
        I('gear', 'designed', 'M', 'Backpacks and rugs', 'Bags and rugs in different sizes and shapes, dyed or enchanted, found or made.'),
        I('body', 'designed', 'M', 'The worn body, second pass', 'Clearer signs when a strain sets in, and which illnesses come from which wear.'),
        I('body', 'designed', 'M', 'Guard and cure medicine', 'Take a guard before a trip to make an illness less likely, or a cure for one illness.'),
        I('loop', 'designed', 'L', 'Rest rooms below', 'Abandoned bars, inns and halls in the dungeon: somewhere safe to rest, heal and mend, sometimes with a trader.'),
        I('beasts', 'deciding', 'M', 'How floors change with depth', 'What each band of floors looks and feels like as you go deeper.'),
        I('family', 'deciding', 'S', 'Brothers and sisters', 'Can a sibling inherit? Can you rejoin after a death? Settling the rules.'),
      ],
    },
    {
      key: 'later', name: 'Later', depth: 'Floor 3 and below', color: 'var(--stone)',
      title: 'The wider world',
      theme: 'Big things that need servers, new needs like hunger, or a settled loop first.',
      items: [
        I('family', 'designed', 'L', 'Friends who grow your family', 'A friend adopted into your family marries and has children, and the tree you share keeps growing.'),
        I('friends', 'idea', 'L', 'Trading between players', 'Swap gear and goods with other families.'),
        I('friends', 'idea', 'L', 'A shared village', 'One village where every player meets.'),
        I('friends', 'designed', 'L', 'Always-on worlds', 'Servers that run the world, so nobody has to host.'),
        I('village', 'idea', 'L', 'Your own house', 'A home for your finds and your family, decorated your way.'),
        I('village', 'idea', 'M', 'The bank', 'A bank in town with more storage.'),
        I('gear', 'idea', 'L', 'Farming', 'Grow food from seed. Some crops only grow in their own place, like a frozen floor.'),
        I('gear', 'idea', 'L', 'Cooking', 'Recipes from what you grow, find or ship in.'),
        I('body', 'deciding', 'M', 'Hunger and thirst', 'Should heroes get hungry? Farming and cooking lean on the answer.'),
        I('gear', 'idea', 'M', 'Strange brews', 'One brew that eases three things for less time, antigravity, and mixes to throw or slip into food.'),
        I('family', 'idea', 'L', 'Companions and pack mules', 'A starter pet, creatures tamed below, mules that carry more, handed down while they live.'),
        I('build', 'idea', 'L', 'Share your levels', 'Publish a level you built, play and rank others. The best ones join the real dungeon.'),
        I('friends', 'idea', 'L', 'Seasonal events', 'Seasonal dungeons, community hunts and rare rewards.'),
        I('friends', 'idea', 'M', 'The endless delve', 'A tunnel with a board for whoever gets deepest.'),
        I('friends', 'idea', 'L', 'Split paths and puzzle rooms', 'Rooms where friends must split up to get through.'),
        I('fight', 'designed', 'M', 'Race abilities', 'One each: Stoneskin, Keen Eye, Second Wind, War Cry, Slip Away, Patch Up, Grave Pull, and one for Tree Folk.'),
        I('fight', 'designed', 'L', 'Every skill tree choice', 'All 104 choices across thirteen trees. Thirty-nine are in today.'),
        I('body', 'idea', 'M', 'Illnesses of place', 'Rot belly in the sewers, whisper sickness in crypts, cold bones in frozen halls.'),
        I('gear', 'idea', 'M', 'Spell books and linked pouches', 'Books of three, five or ten pages, and a pouch shared with whoever holds its pair.'),
      ],
    },
  ];

  const REBUILD = [
    ['done', 'Floors, walls and roofs', 'With stairs and ladders. Roofs join into ridges and valleys by themselves.'],
    ['done', 'Any size, any angle', 'Pieces down to an eighth of a tile, turned in steps as small as fifteen degrees.'],
    ['done', 'Doors', 'Doors, iron gates, hidden walls that sink, rotating walls, broken walls.'],
    ['done', 'The old look', "The demo's camera, fades, wooden decks and torchlit dark."],
    ['done', 'Walk it as your hero', 'Press Play: the hero, faces, rolls and climbing from the demo.'],
    ['done', 'Lights', 'Torches, candles, braziers, lamps and chandeliers in eight colours.'],
    ['doing', 'Props', 'Furniture and clutter, placed exactly where you point.'],
    ['next', 'Windows and railings', ''],
    ['next', 'Water and lava', ''],
    ['next', 'Moving blocks', 'Lifts, bridges, things that slide.'],
    ['next', 'Wiring', 'Anything can switch anything.'],
    ['next', 'The game moves in', 'Zones, items, monsters, then the village, one at a time.'],
  ];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // The rebuild track
  const rb = document.getElementById('rebuildTrack');
  REBUILD.forEach(([state, title, text]) => {
    const d = el('div', state === 'done' ? 'done' : '');
    d.append(el('small', '', state === 'done' ? 'Built' : state === 'doing' ? 'Started' : 'To build'), el('b', '', title));
    if (text) d.append(el('span', '', text));
    rb.append(d);
  });

  // Now / Next / Later
  const host = document.getElementById('stages');
  const counts = {};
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
      counts[it.area] = (counts[it.area] || 0) + 1;
      const card = el('article', 'item');
      card.dataset.area = it.area;
      const top = el('div', 'item__top');
      const [sl, sc] = STATUS[it.status];
      top.append(el('span', 'item__area', AREAS[it.area]), el('span', `tag ${sc}`, sl));
      const size = el('div', 'size');
      const [n, sw] = SIZE[it.size];
      for (let i = 1; i <= 3; i++) size.append(el('i', i <= n ? 'on' : ''));
      size.append(el('span', '', sw));
      card.append(top, el('h4', '', it.title), el('p', '', it.text), size);
      grid.append(card);
    });
    sec.append(grid);
    host.append(sec);
  });

  // Filters
  const bar = document.getElementById('filters');
  const total = STAGES.reduce((n, s) => n + s.items.length, 0);
  const mk = (key, label, n) => {
    const b = el('button', '');
    b.type = 'button';
    b.dataset.area = key;
    b.setAttribute('aria-pressed', key === 'all' ? 'true' : 'false');
    b.append(document.createTextNode(label), el('small', '', String(n)));
    b.addEventListener('click', () => {
      [...bar.children].forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      document.querySelectorAll('.item').forEach((c) => { c.hidden = key !== 'all' && c.dataset.area !== key; });
      document.querySelectorAll('.stage').forEach((s) => { s.hidden = ![...s.querySelectorAll('.item')].some((c) => !c.hidden); });
    });
    bar.append(b);
  };
  mk('all', 'Everything', total);
  Object.entries(AREAS).forEach(([k, v]) => counts[k] && mk(k, v, counts[k]));

  // Shipped: every x.y.0 release from the game's changelog, newest first
  const sh = document.getElementById('shipped');
  [...window.UC.releases].reverse().forEach((r) => {
    const d = el('div', '');
    d.id = `v${r.v}`;
    const date = new Date(r.date + 'T12:00:00');
    d.append(el('small', '', `${r.v}, ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`), el('b', '', r.title), el('span', '', r.key));
    sh.append(d);
  });
  const more = document.getElementById('shippedMore');
  more?.addEventListener('click', () => {
    sh.classList.toggle('is-all');
    more.textContent = sh.classList.contains('is-all') ? 'Show fewer' : `Show all ${window.UC.releases.length}`;
  });
  if (location.hash.startsWith('#v')) sh.classList.add('is-all');
})();
