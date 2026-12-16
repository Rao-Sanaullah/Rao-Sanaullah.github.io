// Mobile menu
document.addEventListener('click', function (e) {
  if (e.target.closest('.burger')) document.querySelector('.menu').classList.toggle('open');
});

// ---------- Publications page ----------
(function () {
  var list = document.getElementById('pub-list');
  if (!list) return;

  var SCHOLAR = 'https://scholar.google.com/citations?user=g1ERx2cAAAAJ';
  var ME = /(sanaullah)/ig;
  var all = [], reviewTitles = [];
  // Awards to show next to Scholar entries (Scholar does not list them). Edit as needed.
  var AWARDS = [{ match: 'eventtospikeconversion', note: 'Best Paper Award' }];
  function award(p) { var t = norm(p.title); for (var i = 0; i < AWARDS.length; i++) if (t.indexOf(AWARDS[i].match) > -1) return AWARDS[i].note; return p.note || ''; }

  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function authors(a) { return esc(a).replace(ME, '<span class="me">$1</span>'); }

  // Under review: edited by hand in data/under_review.json
  fetch('data/under_review.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (items) {
    var box = document.getElementById('review-list');
    reviewTitles = items.map(function (p) { return norm(p.title); });
    if (!items.length) { document.getElementById('review-section').style.display = 'none'; return; }
    box.innerHTML = items.map(function (p) {
      return '<div class="pub"><div class="t">' + esc(p.title) + '</div>' +
        (p.authors ? '<div class="a">' + authors(p.authors) + '</div>' : '') +
        '<div class="v">' + esc(p.venue) + ' <span class="badge b-rev">' + esc(p.status || 'Under review') + '</span></div>' +
        (p.link ? '<div class="x"><a href="' + esc(p.link) + '">Project page</a></div>' : '') + '</div>';
    }).join('');
    render();
  }).catch(function () { document.getElementById('review-section').style.display = 'none'; });

  // Published: synced weekly from Google Scholar into data/publications.json
  fetch('data/publications.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    all = d.publications || [];
    var m = d.metrics || {};
    document.getElementById('m-cites').textContent = m.citations != null ? m.citations : '—';
    document.getElementById('m-h').textContent = m.h_index != null ? m.h_index : '—';
    document.getElementById('m-i10').textContent = m.i10_index != null ? m.i10_index : '—';
    document.getElementById('m-count').textContent = all.length;
    document.getElementById('sync-note').innerHTML = d.updated
      ? 'Synced from <a href="' + SCHOLAR + '">Google Scholar</a> on ' + esc(d.updated) + '.'
      : 'Not synced from Google Scholar yet. <a href="' + SCHOLAR + '">See the full list on Google Scholar</a>.';
    var years = Array.from(new Set(all.map(function (p) { return p.year; }).filter(Boolean))).sort().reverse();
    var sel = document.getElementById('year');
    years.forEach(function (y) { var o = document.createElement('option'); o.value = y; o.textContent = y; sel.appendChild(o); });
    render();
  }).catch(function () {
    list.innerHTML = '<p>Could not load the publication list. <a href="' + SCHOLAR + '">See Google Scholar</a>.</p>';
  });

  function render() {
    var q = norm(document.getElementById('q').value);
    var y = document.getElementById('year').value;
    var sort = document.getElementById('sort').value;
    var items = all.filter(function (p) {
      if (reviewTitles.indexOf(norm(p.title)) > -1) return false;
      if (y && String(p.year) !== y) return false;
      return !q || norm(p.title + p.authors + p.venue).indexOf(q) > -1;
    });
    if (sort === 'cites') items.sort(function (a, b) { return (b.citations || 0) - (a.citations || 0); });
    else items.sort(function (a, b) { return (b.year || 0) - (a.year || 0); });

    if (!items.length) { list.innerHTML = all.length ? '<p style="color:var(--muted)">No matching publications.</p>' : '<p style="color:var(--muted)">The list loads from Google Scholar after the first sync. Meanwhile, see <a href="' + SCHOLAR + '">Google Scholar</a>.</p>'; return; }
    var html = '', last = null;
    items.forEach(function (p) {
      if (sort !== 'cites' && p.year !== last) { html += '<div class="year">' + esc(p.year || 'Other') + '</div>'; last = p.year; }
      html += '<div class="pub"><div class="t">' + (p.link ? '<a href="' + esc(p.link) + '" style="color:inherit">' + esc(p.title) + '</a>' : esc(p.title)) + '</div>' +
        (p.authors ? '<div class="a">' + authors(p.authors) + '</div>' : '') +
        (p.venue ? '<div class="v">' + esc(p.venue) + (award(p) ? ' <span class="badge b-award">' + esc(award(p)) + '</span>' : '') + '</div>' : '') +
        (p.citations ? '<div class="x"><span class="badge b-cite">Cited by ' + p.citations + '</span></div>' : '') + '</div>';
    });
    list.innerHTML = html;
  }
  ['q', 'year', 'sort'].forEach(function (id) { document.getElementById(id).addEventListener('input', render); });
})();

// ---------- CV page: publications from the same data files ----------
(function () {
  var box = document.getElementById('cv-pubs');
  if (!box) return;
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function line(p, tag) {
    return '<div class="cv-pub">' + (p.authors ? esc(p.authors).replace(/\.$/, '') + '. ' : '') + '<b>' + esc(p.title) + '</b>. <i>' + esc(p.venue) + '</i>' +
      (p.year ? ', ' + p.year : '') + (tag ? ' (' + esc(tag) + ')' : '') + '.</div>';
  }
  Promise.all([
    fetch('data/under_review.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return []; }),
    fetch('data/publications.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; })
  ]).then(function (res) {
    var rev = res[0] || [], pubs = ((res[1] || {}).publications || []).slice();
    pubs.sort(function (a, b) { return (b.year || 0) - (a.year || 0); });
    var html = '';
    if (rev.length) html += '<h3 class="cv-title" style="margin:6px 0 4px">Under review</h3>' + rev.map(function (p) { return line(p, p.status || 'under review'); }).join('');
    if (pubs.length) html += '<h3 class="cv-title" style="margin:12px 0 4px">Published</h3>' + pubs.map(function (p) { return line(p); }).join('');
    box.innerHTML = html || '<p class="cv-note">See the Publications page.</p>';
  });
})();

// ---------- Videos: load and play only when on screen ----------
(function () {
  var vids = document.querySelectorAll('video.lazyvid');
  if (!vids.length) return;
  function start(v) { if (!v.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!('IntersectionObserver' in window)) { vids.forEach(start); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) start(e.target); else if (!e.target.paused) e.target.pause(); });
  }, { threshold: 0.35 });
  vids.forEach(function (v) { io.observe(v); });
})();

// ---------- Home: recent publications (newest from Google Scholar, plus under review) ----------
(function () {
  var box = document.getElementById('recent-pubs');
  if (!box) return;
  var SCHOLAR = 'https://scholar.google.com/citations?user=g1ERx2cAAAAJ';
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  Promise.all([
    fetch('data/publications.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; }),
    fetch('data/under_review.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return []; })
  ]).then(function (res) {
    var pubs = ((res[0] || {}).publications || []).slice().sort(function (a, b) { return (b.year || 0) - (a.year || 0); }).slice(0, 6);
    var rev = (res[1] || []).slice(0, 2);
    var html = pubs.map(function (p) {
      var t = p.link ? '<a href="' + esc(p.link) + '" style="color:inherit">' + esc(p.title) + '</a>' : esc(p.title);
      var award = /event-to-spike conversion/i.test(p.title) ? ' <span class="badge b-award">Best Paper Award</span>' : '';
      return '<div class="rp"><div class="t">' + t + '</div><div class="v">' + esc(p.venue) + (p.year ? ', ' + p.year : '') + award + '</div></div>';
    }).join('');
    html += rev.map(function (p) {
      return '<div class="rp review"><div class="t">' + esc(p.title) + '</div><div class="v">' + esc(p.venue) + ' <span class="badge b-rev">' + esc(p.status || 'Under review') + '</span></div></div>';
    }).join('');
    box.innerHTML = html || '<p style="color:var(--muted)">Publications appear here after the first Google Scholar sync. See <a href="' + SCHOLAR + '">Google Scholar</a>.</p>';
  });
})();
