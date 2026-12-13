(function () {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const icon = (name) => '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  function hydrateIcons(root = document) {
    $$('[data-icon]', root).forEach((el) => { if (!el.firstChild) el.innerHTML = icon(el.dataset.icon); });
  }

  function session(key, value) {
    try {
      if (value === undefined) return sessionStorage.getItem(key);
      sessionStorage.setItem(key, value);
    } catch (e) { return null; }
  }

  gsap.registerPlugin(ScrollTrigger);
  document.addEventListener('touchstart', () => {}, { passive: true }); // lets iOS show :active press states on touch-down

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function goTo(target) {
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else if (typeof target === 'number') window.scrollTo({ top: target });
    else target.scrollIntoView();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    const el = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!el) return;
    e.preventDefault();
    goTo(el);
    history.replaceState(null, '', hash);
  });

  /* ---------- Hero: a title sequence ----------
     Six title cards share one frame. Scroll picks the card (the hero pin in initScenes); every part of a card
     carries data-c, so one pass sets which is live (is-on) and which are done (is-past). CSS does the motion. */
  const hero = $('.hero');
  const heroParts = $$('[data-c]', hero);
  const CARDS = $$('.ht--top .ln', hero).length;
  let cardNow = -1;
  function setCard(n) {
    if (n === cardNow) return;
    cardNow = n;
    heroParts.forEach((el) => {
      const c = Number(el.dataset.c);
      el.classList.toggle('is-on', c === n);
      el.classList.toggle('is-past', c < n);
    });
    hero.dataset.card = n;
  }
  // a fake but honest clock: four seconds a card, 24 frames a second
  function setHeroProgress(p) {
    hero.style.setProperty('--hp', p.toFixed(4));
    const f = Math.round(p * CARDS * 4 * 24);
    $('#heroTc').textContent = ['00', '00', pad2(Math.floor(f / 24)), pad2(f % 24)].join(':');
  }

  function heroIn() {
    if (reduce) { setCard(0); return; }
    gsap.timeline()
      .fromTo('.hero-shot', { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0.05)
      .fromTo('.hero-meta, .hero-bar', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.8)
      .call(() => { if (cardNow < 0) setCard(0); }, null, 0.55);
  }

  /* ---------- Intro ---------- */
  function runIntro(done) {
    document.body.classList.remove('is-loading');
    heroIn();
    done();
  }

  /* ---------- Interface: UI builds itself ---------- */
  const stage = $('#uiStage');
  const stageItems = $$('#stageList li');
  let stageNow = -1;
  let clickTimers = [];

  function setStage(n) {
    if (n === stageNow) return;
    stageNow = n;
    for (let s = 1; s <= 4; s++) stage.classList.toggle('s' + s, n >= s);
    stageItems.forEach((li, i) => {
      li.classList.toggle('is-active', i === n);
      li.classList.toggle('is-done', i < n);
    });
    clickTimers.forEach(clearTimeout);
    clickTimers = [];
    if (n >= 4) {
      const r = stage.getBoundingClientRect();
      const p = $('.ph-play', stage).getBoundingClientRect();
      stage.style.setProperty('--cx0', r.width * 0.45 + 'px');
      stage.style.setProperty('--cy0', r.height * 1.05 + 'px');
      stage.style.setProperty('--cx', p.left - r.left + p.width * 0.45 + 'px');
      stage.style.setProperty('--cy', p.top - r.top + p.height * 0.5 + 'px');
      clickTimers.push(setTimeout(() => stage.classList.add('is-clicked'), 1100));
      clickTimers.push(setTimeout(() => { stage.classList.remove('is-clicked'); stage.classList.add('is-playing'); }, 1280));
    } else {
      stage.classList.remove('is-clicked', 'is-playing');
    }
  }

  // the home page shows the first three; ui.html shows them all
  function renderCases() {
    $('#caseCount').textContent = UI_PROJECTS.length;
    $('#cases').innerHTML = UI_PROJECTS.slice(0, 3).map((p) => (
      // the picture sits above the text, so it keeps its own colour; with a case study, the whole card is the link
      '<article class="case case--' + esc(p.tone) + (p.caseStudy ? ' case--link' : '') + '">' +
        '<div class="case-media">' +
          (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : '<span class="case-mark" aria-hidden="true">' + esc(p.name.charAt(0)) + '</span>') +
        '</div>' +
        '<div class="case-body">' +
          '<span class="case-tag">' + esc(p.tag || 'Concept') + '</span>' +
          '<h4 class="case-name">' + esc(p.name) + '</h4>' +
          '<p class="case-sum">' + esc(p.summary) + '</p>' +
          '<p class="case-meta"><span>' + esc(p.role) + '</span><span>' + esc(p.platform) + '</span><span>' + esc(p.year) + '</span></p>' +
          (p.caseStudy
            ? '<a class="case-cta link-arrow" href="' + esc(p.caseStudy) + '">Read case study <span class="ic" data-icon="arrow-right"></span></a>'
            : '<span class="case-cta case-cta--soon">Case study in progress</span>') +
        '</div>' +
      '</article>'
    )).join('');
  }

  /* ---------- The Edit: scrub through clips ---------- */
  const strip = $('#tlStrip');
  const tlViewport = $('.tl-viewport');
  const clips = [];
  let activeClip = -1;

  function renderTimeline() {
    let html = '';
    PORTFOLIO_DATA.filter((cat) => cat.timeline !== false).forEach((cat) => {
      const picks = cat.items.slice().sort((a, b) => a.number - b.number).slice(0, 2);
      html += '<div class="tl-group" data-cat="' + esc(cat.slug) + '"><div class="tl-v2">' + esc(cat.name) + '</div><div class="tl-v1">';
      picks.forEach((item) => {
        const w = item.ratio === 'horizontal' ? 230 : 150;
        html += '<button type="button" class="tl-clip" data-i="' + clips.length + '" style="width:' + w + 'px;background-image:url(&quot;' + encodeURI(item.thumbnail) + '&quot;)" aria-label="Show ' + esc(item.title) + '"></button>';
        clips.push({ item, cat });
      });
      html += '</div></div>';
    });
    strip.insertAdjacentHTML('beforeend', html);
    $$('.tl-clip', strip).forEach((el, i) => { clips[i].el = el; clips[i].group = el.closest('.tl-group'); });
    drawWave();
  }

  function drawWave() {
    const canvas = $('#tlWave');
    const w = strip.scrollWidth;
    const h = 44;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.fillStyle = 'rgba(163,163,170,.35)';
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let amp = 0.4;
    const pad = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
    for (let x = pad; x < w - pad; x += 3) {
      amp += (rand() - 0.5) * 0.25;
      amp = Math.max(0.12, Math.min(0.95, amp));
      const bh = Math.max(2, amp * (h - 10) * (0.6 + rand() * 0.4));
      ctx.fillRect(x, (h - bh) / 2, 2, bh);
    }
  }

  const monitor = $('#monitor');
  const pad2 = (n) => String(n).padStart(2, '0');
  function setClip(i) {
    if (i === activeClip || !clips[i]) return;
    const prev = clips[activeClip];
    if (prev) { prev.el.classList.remove('is-active'); prev.group.classList.remove('is-active'); }
    activeClip = i;
    const { item, cat, el, group } = clips[i];
    const wide = item.ratio === 'horizontal';
    el.classList.add('is-active');
    group.classList.add('is-active');
    const img = $('#monitorImg');
    img.src = item.thumbnail;
    img.alt = item.title;
    monitor.classList.toggle('is-wide', wide);
    monitor.style.setProperty('--prog', ((i + 1) / clips.length * 100).toFixed(1) + '%');
    $('#monFmt').textContent = wide ? '16:9' : '9:16';
    $('#monTc').textContent = '00:00:' + pad2(i * 4 % 60) + ':' + pad2(i * 7 % 24);
    $('#clipNo').textContent = pad2(i + 1) + ' / ' + pad2(clips.length);
    $('#clipCat').textContent = cat.name;
    $('#clipFmt').textContent = wide ? 'Landscape film, 16:9' : 'Reel, 9:16';
    $('#clipTitle').textContent = item.title;
    $('#clipLink').href = item.link;
  }

  function clipAt(pos) {
    for (let i = 0; i < clips.length; i++) {
      const el = clips[i].el;
      if (pos >= el.offsetLeft - 2 && pos < el.offsetLeft + el.offsetWidth + 2) return i;
    }
    return -1;
  }

  /* ---------- Designing: a logo built in a design app ----------
     The emblem's anchor points are read from its own path data, so the vector stage shows the real nodes. */
  const app = $('#artApp');
  const artItems = $$('#artStages li');
  let artNow = -1;

  function anchorsOf(d) {
    const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
    const take = { M: 2, L: 2, T: 2, C: 6, S: 4, Q: 4, A: 7, H: 1, V: 1, Z: 0 };
    const pts = [];
    let x = 0, y = 0, sx = 0, sy = 0, cmd = 'M', i = 0;
    while (i < tok.length) {
      if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
      const up = cmd.toUpperCase();
      const rel = cmd !== up;
      if (up === 'Z') { x = sx; y = sy; continue; }
      const a = tok.slice(i, i + take[up]).map(Number);
      i += take[up];
      if (up === 'H') x = rel ? x + a[0] : a[0];
      else if (up === 'V') y = rel ? y + a[0] : a[0];
      else { x = rel ? x + a[a.length - 2] : a[a.length - 2]; y = rel ? y + a[a.length - 1] : a[a.length - 1]; }
      if (up === 'M') { sx = x; sy = y; if (!rel) cmd = 'L'; else cmd = 'l'; }
      pts.push([x, y]);
    }
    return pts;
  }

  function initArt() {
    const ems = $$('#artMark .em');
    const pts = ems.flatMap((p) => anchorsOf(p.getAttribute('d')));
    $('#artAnchors').innerHTML = pts.map(([x, y]) => '<rect x="' + (x - 7).toFixed(1) + '" y="' + (y - 7).toFixed(1) + '" width="14" height="14"/>').join('');
    $('#artNodes').textContent = pts.length + ' anchor points';
    ems.forEach((p) => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
  }

  function setArt(n) {
    if (n === artNow) return;
    artNow = n;
    for (let k = 0; k < 4; k++) app.classList.toggle('s' + k, k === n);
    artItems.forEach((li, i) => {
      li.classList.toggle('is-active', i === n);
      li.classList.toggle('is-done', i < n);
    });
  }

  /* ---------- Darkroom ----------
     Frames develop from negative as they come on screen. Three are circled as picks; every few seconds one
     circle is wiped off and drawn on another frame, the way an editor keeps re-picking a contact sheet. */
  const pickPath = '<svg class="pick" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M52 5 C82 4 97 24 95 52 C93 81 72 96 46 95 C19 94 4 74 5 47 C6 23 26 7 58 9"/></svg>';

  const HOME_PHOTOS = 10; // the rest live on photos.html

  function renderSheet() {
    $('#photoCount').textContent = PHOTOS.length + ' photographs, ' + STORIES.length + (STORIES.length === 1 ? ' story' : ' stories');
    $('#sheet').innerHTML = PHOTOS.slice(0, HOME_PHOTOS).map((p) => (
      '<figure class="frame frame--' + esc(p.shape || 'normal') + (p.pick ? ' is-picked' : '') + '">' +
        '<img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy">' + pickPath +
      '</figure>'
    )).join('');

    const frames = $$('.frame');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const i = frames.indexOf(entry.target);
        setTimeout(() => entry.target.classList.add('is-developed'), (i % 4) * 180);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    frames.forEach((f) => io.observe(f));

    if (!reduce) {
      let onScreen = false;
      new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe($('#sheet'));
      setInterval(() => {
        if (!onScreen || document.hidden) return;
        const picked = frames.filter((f) => f.classList.contains('is-picked'));
        const free = frames.filter((f) => !f.classList.contains('is-picked') && f.classList.contains('is-developed'));
        if (!picked.length || !free.length) return;
        picked[Math.floor(Math.random() * picked.length)].classList.remove('is-picked');
        free[Math.floor(Math.random() * free.length)].classList.add('is-picked');
      }, 3200);
    }

    if (!finePointer || reduce) return;
    const loupe = $('#loupe');
    const ZOOM = 2.4;
    const R = 90;
    $('#sheet').addEventListener('pointermove', (e) => {
      const frame = e.target.closest('.frame.is-developed');
      if (!frame) { loupe.classList.remove('is-on'); return; }
      const img = $('img', frame);
      if (!img.naturalWidth) return;
      const r = img.getBoundingClientRect();
      const scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const x = e.clientX - r.left - (r.width - dw) / 2;
      const y = e.clientY - r.top - (r.height - dh) / 2;
      loupe.style.left = e.clientX + 'px';
      loupe.style.top = e.clientY + 'px';
      loupe.style.backgroundImage = 'url("' + img.currentSrc + '")';
      loupe.style.backgroundSize = dw * ZOOM + 'px ' + dh * ZOOM + 'px';
      loupe.style.backgroundPosition = -(x * ZOOM - R) + 'px ' + -(y * ZOOM - R) + 'px';
      loupe.classList.add('is-on');
    });
    $('#sheet').addEventListener('pointerleave', () => loupe.classList.remove('is-on'));
  }

  /* ---------- Graphics: a wall of finished pieces ----------
     Pieces hang in rows. Inside a row each one grows in proportion to its aspect ratio, so the row shares
     one height and fills the width exactly: every piece is shown whole, nothing is cropped. Wide screens
     hang four to a row; phones hang two. A short last row keeps the
     height of a full one instead of blowing up to fill the width. */
  // REPLACE: the pieces in the home strip, by title, in order. Empty shows every piece in graphics-data.js.
  const HOME_STRIP = [];

  function renderStrip() {
    const strip = $('#gfxStrip');
    const all = GRAPHICS_DATA.flatMap((cat) => cat.items.map((item) => ({ item, cat })));
    const pieces = HOME_STRIP.length ? HOME_STRIP.map((t) => all.find((p) => p.item.title === t)).filter(Boolean) : all;
    // the set runs twice so the loop has no seam; the copy is hidden from screen readers and the tab order
    const set = (copy) => pieces.map((p) => (
      '<a class="sp" href="graphics.html#' + esc(p.cat.slug) + '" style="--r:' + (p.item.width / p.item.height).toFixed(4) + '"' +
        (copy ? ' aria-hidden="true" tabindex="-1"' : ' aria-label="' + esc(p.item.title + ', ' + p.cat.name) + '"') + '>' +
        '<img src="' + esc(encodeURI(p.item.image)) + '" alt="" width="' + p.item.width + '" height="' + p.item.height + '" loading="lazy">' +
      '</a>'
    )).join('');
    $('#gfxTrack').innerHTML = set(false) + set(true);
    $('#gfxTrack').style.setProperty('--dur', pieces.length * 6 + 's');

    const btn = $('#stripPause');
    btn.addEventListener('click', () => {
      const paused = strip.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(paused));
      btn.querySelector('.strip-pause-t').textContent = paused ? 'Play' : 'Pause';
    });
    // no motion off screen
    new IntersectionObserver(([e]) => strip.classList.toggle('is-off', !e.isIntersecting)).observe(strip);
  }

  /* ---------- Contact ---------- */
  function initContact() {
    $('#year').textContent = new Date().getFullYear();
    $('#socials').innerHTML = SITE.socials.filter((s) => s.href).map((s) =>
      '<li><a class="link-arrow" href="' + esc(s.href) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + ' <span class="ic" data-icon="arrow-up-right"></span></a></li>'
    ).join('');

    const btn = $('#copyBtn');
    const label = $('.copy-label', btn);
    btn.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(SITE.email); ok = true; } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = SITE.email;
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        ta.remove();
      }
      label.textContent = ok ? 'Copied' : 'Copy failed';
      btn.classList.toggle('is-copied', ok);
      setTimeout(() => { label.textContent = 'Copy'; btn.classList.remove('is-copied'); }, 2000);
    });

    initForm();
  }

  /* The form: checked on blur and on send, each error under its own field; sent as JSON to SITE.form.
     If the send fails, the message is kept and a mail link carries it instead. */
  function initForm() {
    const form = $('#cform');
    const status = $('#cfStatus');
    const send = $('#cfBtn');
    const fields = {
      name: { el: $('#cfName'), err: $('#cfNameErr'), check: (v) => v.trim() ? '' : 'I\'ll need a name. "Hey you" feels cold.' },
      email: { el: $('#cfEmail'), err: $('#cfEmailErr'), check: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'That email won\'t reach anyone. Try one like name@example.com.' },
      message: { el: $('#cfMsg'), err: $('#cfMsgErr'), check: (v) => v.trim().length >= 10 ? '' : 'A bit more, please. At least a sentence; I\'m good, not psychic.' }
    };
    const validate = (f) => {
      const msg = f.check(f.el.value);
      f.err.textContent = msg;
      f.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) f.el.setAttribute('aria-describedby', f.err.id); else f.el.removeAttribute('aria-describedby');
      return !msg;
    };
    Object.values(fields).forEach((f) => {
      f.el.addEventListener('blur', () => { if (f.el.value) validate(f); });
      f.el.addEventListener('input', () => { if (f.el.getAttribute('aria-invalid') === 'true') validate(f); });
    });

    const mailto = (data) => 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Project enquiry from ' + data.name) + '&body=' + encodeURIComponent(data.message + '\n\n' + data.name + ', ' + data.email);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = Object.values(fields).filter((f) => !validate(f));
      if (bad.length) { bad[0].el.focus(); return; }
      if (form.elements._honey.value) return; // a bot filled the hidden field
      const data = {
        name: fields.name.el.value.trim(),
        email: fields.email.el.value.trim(),
        message: fields.message.el.value.trim(),
        updates: form.elements.updates.checked ? 'Yes, email me when new work goes up' : 'No',
        _subject: 'Portfolio: new message from ' + fields.name.el.value.trim(),
        _template: 'table'
      };
      send.disabled = true;
      send.textContent = 'Sending';
      status.className = 'cf-status';
      status.textContent = '';
      try {
        const res = await fetch(SITE.form, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || String(json.success) === 'false') throw new Error(json.message || res.status);
        form.reset();
        status.classList.add('is-ok');
        status.textContent = 'Sent. I\'ll write back soon, probably with a pun.';
      } catch (err) {
        status.classList.add('is-err');
        status.innerHTML = 'That didn\'t go through, which is awkward for both of us. Your message is still here; <a href="' + esc(mailto(data)) + '">send it by email instead</a>.';
      } finally {
        send.disabled = false;
        send.textContent = 'Send message';
      }
    });
  }

  /* ---------- Timeline dock ---------- */
  const scenes = $$('[data-scene]');
  const dockTrack = $('#dockTrack');
  const dockHead = $('#dockHead');
  const dockClips = [];
  let starts = [];
  let activeScene = -1;

  function buildDock() {
    scenes.forEach((sec) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dock-clip';
      b.textContent = sec.dataset.scene;
      b.dataset.short = sec.dataset.short || sec.dataset.scene;
      b.setAttribute('aria-label', 'Go to ' + sec.dataset.scene);
      b.addEventListener('click', () => goTo(sec));
      dockTrack.appendChild(b);
      dockClips.push(b);
    });
  }

  function measureDock() {
    const max = ScrollTrigger.maxScroll(window);
    starts = scenes.map((sec) => Math.min(max, Math.max(0, sec.getBoundingClientRect().top + window.scrollY)));
    starts.forEach((s, i) => {
      const end = i < starts.length - 1 ? starts[i + 1] : max + window.innerHeight;
      dockClips[i].style.flexGrow = Math.max(1, end - s);
    });
    updateDock(window.scrollY);
  }

  const navLinks = $$('.topnav a[href^="#"]');
  const navTargets = navLinks.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  const topbar = $('.topbar');
  function updateDock(y) {
    let i = 0;
    while (i < starts.length - 1 && y >= starts[i + 1] - 2) i++;
    const max = ScrollTrigger.maxScroll(window);
    const end = i < starts.length - 1 ? starts[i + 1] : max;
    const frac = end > starts[i] ? Math.min(1, (y - starts[i]) / (end - starts[i])) : 1;
    const clip = dockClips[i];
    dockHead.style.transform = 'translateX(' + (clip.offsetLeft + frac * clip.offsetWidth) + 'px)';

    if (i !== activeScene) {
      activeScene = i;
      dockClips.forEach((c, k) => c.classList.toggle('is-active', k === i));
    }

    // the top nav follows its own targets, so Contact lights up even though the dock folds it into Credits
    let n = -1;
    navTargets.forEach((t, k) => { if (t && t.getBoundingClientRect().top < window.innerHeight * 0.4) n = k; });
    navLinks.forEach((a, k) => a.classList.toggle('is-active', k === n));

    topbar.classList.toggle('is-top', y < 40);

    const frames = Math.floor(Math.max(0, y) / 6);
    const ff = frames % 24;
    const secs = Math.floor(frames / 24);
    $('#timecode').textContent = [Math.floor(secs / 3600), Math.floor(secs / 60) % 60, secs % 60, ff].map((n) => String(n).padStart(2, '0')).join(':');
  }

  /* ---------- Scroll scenes ---------- */
  function initScenes() {
    const mm = gsap.matchMedia();
    mm.add({ desktop: '(min-width: 768px)', mobile: '(max-width: 767px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
      const { desktop, motion } = ctx.conditions;

      if (motion) {
        // Chapter cards: the title rises out of black while the card arrives, the motif plays
        // while it is pinned (--p), then the title lifts away as the next scene cuts in.
        $$('.chapter').forEach((ch) => {
          const copy = $('.chapter-copy', ch);
          gsap.timeline({
            scrollTrigger: {
              trigger: ch, start: 'top bottom', end: 'bottom top', scrub: 0.5,
              refreshPriority: -1, // measure after the pinned scenes above have added their scroll length
              onUpdate: (self) => {
                const p = self.progress;
                const at = (from, span) => Math.min(1, Math.max(0, (p - from) / span)).toFixed(3);
                ch.style.setProperty('--p', at(0.3, 0.42));
                ch.style.setProperty('--fin', at(0.04, 0.26));
                ch.style.setProperty('--fout', (1 - at(0.72, 0.28)).toFixed(3));
              }
            }
          })
            .fromTo(copy, { opacity: 0, y: 90 }, { opacity: 1, y: 0, duration: 0.24, ease: 'power3.out' }, 0.1)
            .to(copy, { opacity: 0, y: -90, scale: 0.96, duration: 0.2, ease: 'power2.in' }, 0.72)
            .set({}, {}, 1);
        });

        ScrollTrigger.create({
          trigger: hero, pin: true, start: 'top top',
          end: () => '+=' + window.innerHeight * (desktop ? 3 : 2.4),
          onUpdate: (self) => {
            setCard(Math.min(CARDS - 1, Math.floor(self.progress * CARDS)));
            setHeroProgress(self.progress);
          }
        });

        ScrollTrigger.create({
          trigger: '.interface-pin', pin: true, start: 'top top',
          end: () => '+=' + window.innerHeight * (desktop ? 2.6 : 1.6),
          onUpdate: (self) => setStage(Math.min(4, Math.floor(self.progress * 5.2)))
        });
        gsap.from('.case', { opacity: 0, y: 40, duration: 1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.cases-grid', start: 'top 80%' } });

        ScrollTrigger.create({
          trigger: '.art-pin', pin: true, start: 'top top',
          end: () => '+=' + window.innerHeight * (desktop ? 2.2 : 1.4),
          onUpdate: (self) => setArt(Math.min(3, Math.floor(self.progress * 4.2)))
        });
      } else {
        setStage(4);
        setArt(3);
      }

      if (desktop && motion) {
        const travel = () => strip.scrollWidth - tlViewport.clientWidth;
        gsap.to(strip, {
          x: () => -travel(), ease: 'none',
          onUpdate: () => {
            const i = clipAt(tlViewport.clientWidth / 2 - gsap.getProperty(strip, 'x'));
            if (i > -1) setClip(i);
          },
          scrollTrigger: { trigger: '.edit-pin', pin: true, start: 'top top', end: () => '+=' + travel() * 1.3, scrub: 0.6, invalidateOnRefresh: true }
        });
      }

      if (desktop && motion) {
        const roll = $('#creditsRoll');
        const screen = $('.credits-screen');
        const rollTravel = () => roll.scrollHeight - screen.clientHeight;
        gsap.to(roll, {
          y: () => -rollTravel(), ease: 'none',
          scrollTrigger: { trigger: '.credits-pin', pin: true, start: 'top top', end: () => '+=' + rollTravel(), scrub: 0.5, invalidateOnRefresh: true }
        });
        gsap.fromTo('.credits-portrait img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.credits-pin', start: 'top bottom', end: 'top top', scrub: true } });
      }

      if (motion) {
        gsap.from('.contact-inner', { opacity: 0, y: 60, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top 85%', end: 'top 25%', scrub: true } });
      }

      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => updateDock(self.scroll()) });
    });

    ScrollTrigger.addEventListener('refresh', measureDock);
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- Boot ---------- */
  renderCases();
  renderTimeline();
  renderSheet();
  renderStrip();
  initArt();
  setArt(0);
  $('#editCount').textContent = PORTFOLIO_DATA.reduce((n, c) => n + c.items.length, 0) + ' edits';
  initContact();
  buildDock();
  hydrateIcons();

  $$('.tl-clip').forEach((el) => el.addEventListener('click', () => setClip(Number(el.dataset.i))));
  setClip(0);

  initScenes();

  runIntro(() => {
    setTimeout(() => window.Soundtrack.showPrompt(), 1400);
    ScrollTrigger.refresh();
  });
})();
