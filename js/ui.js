/* UI work page. Renders every project in UI_PROJECTS (site-data.js), in order, with a chip for each.
   Runs before js/study.js, which then adds icons, reveals, smooth scroll and the top bar. */
(function () {
  'use strict';

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const list = document.getElementById('uiList');
  if (!list || typeof UI_PROJECTS === 'undefined') return;

  document.getElementById('uiToc').innerHTML = UI_PROJECTS.map((p) => '<a class="chip" href="#' + esc(p.slug) + '">' + esc(p.name) + '</a>').join('');

  // the picture is the link too, so the whole row reads as one target; the words stay off the picture
  list.innerHTML = UI_PROJECTS.map((p, i) => (
    '<article class="ui-case' + (p.caseStudy ? ' ui-case--link' : '') + '" id="' + esc(p.slug) + '" data-reveal>' +
      '<div class="ui-media">' + (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="' + (i < 2 ? 'eager' : 'lazy') + '">' : '') + '</div>' +
      '<div class="ui-body">' +
        '<p class="ui-n mono"><span>' + String(i + 1).padStart(2, '0') + '</span>' + esc(p.tag || 'Concept') + '</p>' +
        '<h3 class="ui-name">' + esc(p.name) + '</h3>' +
        '<p class="ui-sum">' + esc(p.summary) + '</p>' +
        '<dl class="ui-meta"><div><dt>Role</dt><dd>' + esc(p.role) + '</dd></div><div><dt>Platform</dt><dd>' + esc(p.platform) + '</dd></div><div><dt>Year</dt><dd>' + esc(p.year) + '</dd></div></dl>' +
        (p.caseStudy
          ? '<a class="link-arrow ui-cta" href="' + esc(p.caseStudy) + '">Read case study <span class="ic" data-icon="arrow-right"></span></a>'
          : '<span class="ui-soon mono">Case study in progress</span>') +
      '</div>' +
    '</article>'
  )).join('');
})();
