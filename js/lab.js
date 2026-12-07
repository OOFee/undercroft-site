/* Site designs. With no settings in the address the site uses the chosen look (SHIP). Review pages can still pass
   ?nav=a&band=c... to try other designs; those are kept on every link to the other pages.
   Theme: light (the village in the morning) / dark (dusk) / system, picked with the switch in the top bar and
   remembered in localStorage 'wo-theme'. Runs in <head> so the right theme is there before the first paint. */
(() => {
  const q = new URLSearchParams(location.search);
  const KEYS = ['nav', 'fx', 'hero', 'chap', 'foot', 'talk', 'theme', 'end', 'band'];
  const SHIP = { nav: 'a', hero: 'e', fx: 'c', chap: 'a', foot: 'b', end: 'b', band: 'b' };
  const d = document.documentElement;
  const keep = [];
  const lab = KEYS.some((k) => q.get(k));
  const L = {};
  KEYS.forEach((k) => { const v = q.get(k) || (lab ? '' : SHIP[k] || ''); L[k] = v; if (v && k !== 'theme') d.dataset[k] = v; if (q.get(k)) keep.push(k + '=' + encodeURIComponent(q.get(k))); });

  // theme: an address setting wins (review pages); otherwise the visitor's own choice, or their system's
  const sys = matchMedia('(prefers-color-scheme: light)');
  let pref = 'system';
  try { pref = localStorage.getItem('wo-theme') || 'system'; } catch (e) {}
  const resolve = () => (lab ? (q.get('theme') === 'dawn' ? 'dawn' : '') : pref === 'light' || (pref === 'system' && sys.matches) ? 'dawn' : '');
  const set = (t) => { L.theme = t; if (t) d.dataset.theme = t; else delete d.dataset.theme; };
  set(resolve());
  window.LAB = L;
  window.WO_THEME = {
    get pref() { return pref; },
    locked: lab,
    choose(p) {
      pref = p; try { localStorage.setItem('wo-theme', p); } catch (e) {}
      const before = L.theme; set(resolve());
      if (L.theme !== before) dispatchEvent(new CustomEvent('wo-theme', { detail: L.theme }));
    },
  };
  sys.addEventListener('change', () => { if (pref === 'system' && !lab) window.WO_THEME.choose('system'); });

  if (!keep.length) return;
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (/^(https?:|mailto:|#)/.test(h) || !/\.html/.test(h)) return;
      const [p, hash] = h.split('#');
      a.setAttribute('href', p + (p.includes('?') ? '&' : '?') + keep.join('&') + (hash ? '#' + hash : ''));
    });
  });
})();
