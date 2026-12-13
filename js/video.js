/* Video page. Renders data.js: FEATURED_EDITS (an empty link shows a "coming soon" slot), the short films,
   then every other category as its own group, with a chip that jumps to it.
   Runs before js/study.js, which then adds icons, reveals, smooth scroll and the top bar. */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (typeof PORTFOLIO_DATA === 'undefined') return;

  const FILMS = 'shortfilms';
  const byNumber = (a, b) => a.number - b.number;
  const card = (item, extra) => (
    '<a class="vcard vcard--' + (item.ratio === 'horizontal' ? 'h' : 'v') + '" href="' + esc(item.link) + '" target="_blank" rel="noopener noreferrer"' + (extra || '') + '>' +
      '<span class="vcard-thumb"><img src="' + esc(encodeURI(item.thumbnail)) + '" alt="" loading="lazy">' +
      '<span class="vcard-play glass" aria-hidden="true"><span class="ic" data-icon="play-fill"></span></span></span>' +
      '<span class="vcard-t">' + esc(item.title) + '</span>' +
      (item.category ? '<span class="vcard-c mono">' + esc(item.category) + '</span>' : '') +
    '</a>'
  );

  const total = PORTFOLIO_DATA.reduce((n, c) => n + c.items.length, 0) + FEATURED_EDITS.filter((f) => f.link).length;
  $('#vidCount').textContent = total + ' edits so far';

  $('#vidFeatured').innerHTML = FEATURED_EDITS.map((f, i) => f.link
    ? card(f, ' data-reveal style="--d:' + i * 0.06 + 's"')
    : '<div class="soon" data-reveal style="--ar:9 / 16;--d:' + i * 0.06 + 's"><span class="ic" data-icon="film-slate"></span><b>New edit</b><small>Coming soon</small></div>'
  ).join('');

  const films = PORTFOLIO_DATA.find((c) => c.slug === FILMS);
  $('#vidFilms').innerHTML = films ? films.items.slice().sort(byNumber).map((f) => card(f, ' data-reveal')).join('') : '';

  const groups = PORTFOLIO_DATA.filter((c) => c.slug !== FILMS);
  $('#vidCats').innerHTML = groups.map((c) => '<a class="chip" href="#cat-' + esc(c.slug) + '">' + esc(c.name) + ' <small>' + c.items.length + '</small></a>').join('');
  $('#vidGroups').innerHTML = groups.map((c) => {
    const items = c.items.slice().sort(byNumber);
    // reels and landscape films in separate grids, so every row shares one shape
    const grid = (list, cls) => list.length ? '<div class="vid-grid' + cls + '">' + list.map((i, k) => card(i, ' data-reveal style="--d:' + Math.min(k * 0.05, 0.3) + 's"')).join('') + '</div>' : '';
    return '<section class="vid-group" id="cat-' + esc(c.slug) + '" aria-label="' + esc(c.name) + '">' +
      '<h3 class="gf-sub-t" data-reveal>' + esc(c.name) + ' <span>' + items.length + (items.length === 1 ? ' edit' : ' edits') + '</span></h3>' +
      grid(items.filter((i) => i.ratio !== 'horizontal'), '') + grid(items.filter((i) => i.ratio === 'horizontal'), ' vid-grid--wide') +
    '</section>';
  }).join('');
})();
