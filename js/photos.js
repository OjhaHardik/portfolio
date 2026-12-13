/* Photography page. Renders STORIES as rails of whole frames, then PHOTOS (site-data.js) as a masonry
   with category filters. Any frame opens full size; the viewer steps through the set it came from
   (that story, or the frames the filter shows), by buttons, arrow keys or a swipe.
   Runs before js/study.js, which then adds icons, rails, reveals, smooth scroll and the top bar. */
(function () {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const grid = $('#phGrid');
  const viewer = $('#viewer');
  if (!grid || typeof PHOTOS === 'undefined') return;
  const stories = typeof STORIES === 'undefined' ? [] : STORIES;

  // every set the viewer can step through: one per story, plus the single frames
  const sets = {};

  $('#phCount').textContent = PHOTOS.length + ' photographs, ' + stories.length + (stories.length === 1 ? ' story' : ' stories');

  /* ---------- Stories: one rail each ---------- */
  $('#phStories').innerHTML = stories.map((st, k) => {
    sets[st.slug] = st.frames.map((f) => ({ src: f.src, alt: f.alt }));
    const n = st.frames.length;
    return '<article class="ph-story" id="story-' + esc(st.slug) + '" aria-labelledby="story-' + esc(st.slug) + '-t">' +
      '<div class="wrap ph-story-head" data-reveal>' +
        '<div><p class="gf-kick mono"><span>Story ' + pad(k + 1) + '</span><span>' + esc(st.place) + '</span></p>' +
        '<h3 class="gf-sub-t" id="story-' + esc(st.slug) + '-t">' + esc(st.title) + ' <span>' + n + ' frames</span></h3>' +
        '<p class="ph-story-sum">' + esc(st.summary) + '</p></div>' +
        '<div class="st-ctl">' +
          '<button type="button" data-rail-prev="rail-' + esc(st.slug) + '" aria-label="Previous frame"><span class="ic" data-icon="caret-left"></span></button>' +
          '<button type="button" data-rail-next="rail-' + esc(st.slug) + '" aria-label="Next frame"><span class="ic" data-icon="caret-right"></span></button>' +
        '</div>' +
      '</div>' +
      '<div class="st-rail ph-rail" id="rail-' + esc(st.slug) + '" data-rail tabindex="0" role="region" aria-label="' + esc(st.title) + ', ' + n + ' frames. Scroll sideways or use the arrow keys.">' +
        st.frames.map((f, i) => (
          '<figure class="ph-frame" style="--r:' + (f.w / f.h).toFixed(4) + '">' +
            '<button type="button" class="ph-open" data-set="' + esc(st.slug) + '" data-i="' + i + '" aria-label="View full size: ' + esc(f.alt) + '">' +
              '<img src="' + esc(encodeURI(f.src)) + '" alt="' + esc(f.alt) + '" width="' + f.w + '" height="' + f.h + '"' + (i > 1 ? ' loading="lazy"' : '') + '>' +
            '</button>' +
            '<figcaption class="mono">' + pad(i + 1) + ' / ' + pad(n) + '</figcaption>' +
          '</figure>'
        )).join('') +
      '</div>' +
    '</article>';
  }).join('');
  if (!stories.length) $('#stories').hidden = true;

  /* ---------- Single frames: filter chips and a masonry ---------- */
  const cats = (typeof PHOTO_CATS === 'undefined' ? [] : PHOTO_CATS).filter((c) => PHOTOS.some((p) => p.cat === c));
  const chip = (label, value, n) => '<button type="button" class="chip" data-cat="' + esc(value) + '" aria-pressed="' + (value === '' ? 'true' : 'false') + '">' + esc(label) + ' <small>' + n + '</small></button>';
  $('#phFilter').innerHTML = chip('All', '', PHOTOS.length) + cats.map((c) => chip(c, c, PHOTOS.filter((p) => p.cat === c).length)).join('');

  grid.innerHTML = PHOTOS.map((p, i) => (
    '<button type="button" class="ph-item ph-open" data-set="frames" data-i="' + i + '" data-cat="' + esc(p.cat || '') + '" aria-label="View full size: ' + esc(p.alt) + '">' +
      '<img src="' + esc(encodeURI(p.src)) + '" alt="' + esc(p.alt) + '"' + (i > 5 ? ' loading="lazy"' : '') + '>' +
    '</button>'
  )).join('');
  const items = Array.from(grid.children);
  const visible = () => items.filter((b) => !b.hidden);
  const frameSet = () => visible().map((b) => ({ src: PHOTOS[b.dataset.i].src, alt: PHOTOS[b.dataset.i].alt, el: b }));

  $('#phFilter').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const cat = b.dataset.cat;
    $('#phFilter').querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    items.forEach((it) => {
      const show = !cat || it.dataset.cat === cat;
      if (show && it.hidden) { it.classList.remove('is-in'); requestAnimationFrame(() => it.classList.add('is-in')); }
      it.hidden = !show;
    });
    $('#phStatus').textContent = 'Showing ' + visible().length + ' of ' + PHOTOS.length + ' photographs' + (cat ? ', ' + cat : '');
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  // each photo rises in once, the first time it comes on screen
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach((el) => io.observe(el));

  /* ---------- Viewer ---------- */
  const vImg = $('#vImg');
  const vCap = $('#vCap');
  const vCount = $('#vCount');
  const lenis = () => window.ST && window.ST.lenis;
  let set = [], current = 0, opener = null;

  function show(i) {
    current = (i + set.length) % set.length;
    const f = set[current];
    vImg.src = encodeURI(f.src);
    vImg.alt = f.alt;
    vCap.textContent = f.alt;
    vCount.textContent = pad(current + 1) + ' / ' + pad(set.length);
    // warm the neighbours so stepping feels instant
    [current + 1, current - 1].forEach((n) => { new Image().src = encodeURI(set[(n + set.length) % set.length].src); });
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ph-open');
    if (!b) return;
    set = b.dataset.set === 'frames' ? frameSet() : sets[b.dataset.set];
    const i = b.dataset.set === 'frames' ? set.findIndex((f) => f.el === b) : Number(b.dataset.i);
    opener = b;
    show(i);
    viewer.showModal();
    if (lenis()) lenis().stop();
  });
  $('#vClose').addEventListener('click', () => viewer.close());
  $('#vPrev').addEventListener('click', () => show(current - 1));
  $('#vNext').addEventListener('click', () => show(current + 1));
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    if (lenis()) lenis().start();
    // back to the frame you ended on when it is in the grid, otherwise to the one you opened
    const last = set[current] && set[current].el;
    const back = last || (opener && opener.closest('.ph-rail') ? opener.closest('.ph-rail').querySelectorAll('.ph-open')[current] : opener);
    if (back) back.focus({ preventScroll: true });
  });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // a sideways swipe on a touch screen steps; a mostly vertical one does nothing
  let sx = 0, sy = 0;
  const fig = $('#vFig');
  fig.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  fig.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch') return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
  });
})();
