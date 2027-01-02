(function () {
  var data = window.ML_VOCAB;
  var listEl = document.getElementById('vocabList');
  if (!data || !listEl) {
    if (listEl) listEl.innerHTML = '<div class="vocab-empty">The vocabulary data could not be loaded. Please refresh the page.</div>';
    return;
  }
  var searchEl = document.getElementById('vocabSearch');
  var levelEl = document.getElementById('vocabLevel');
  var topicEl = document.getElementById('vocabTopic');
  var resetEl = document.getElementById('vocabReset');
  var countEl = document.getElementById('vocabCount');
  var pageInfoEl = document.getElementById('vocabPageInfo');
  var prevEl = document.getElementById('vocabPrev');
  var nextEl = document.getElementById('vocabNext');
  var PER = 20;

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var topicNames = {};
  data.topics.forEach(function (t) { topicNames[t.id] = t.title; });
  data.topics.forEach(function (t) {
    var o = document.createElement('option');
    o.value = t.id; o.textContent = t.title;
    topicEl.appendChild(o);
  });
  var entries = data.entries.map(function (e) {
    var pyN = norm(e.p);
    return {
      raw: e,
      search: [e.z, pyN, pyN.replace(/\s+/g, ''), norm(e.e), norm(e.pos)].join(' ')
    };
  });
  var state = { q: '', level: '', topic: '', page: 1 };

  function getFiltered() {
    var q = norm(state.q).trim();
    var compact = q.replace(/\s+/g, '');
    return entries.filter(function (item) {
      var e = item.raw;
      if (state.level) {
        if (state.level.indexOf('new-') === 0 && String(e.n) !== state.level.slice(4)) return false;
        if (state.level.indexOf('old-') === 0 && String(e.o) !== state.level.slice(4)) return false;
      }
      if (state.topic && !(e.t && e.t.indexOf(state.topic) !== -1)) return false;
      if (q) {
        if (item.search.indexOf(q) === -1 && (!compact || item.search.replace(/\s+/g, '').indexOf(compact) === -1)) return false;
      }
      return true;
    });
  }
  function levelLabel(e) {
    var out = [];
    if (e.n) out.push('New HSK ' + (String(e.n) === '7' ? '7–9' : e.n));
    if (e.o) out.push('Classic HSK ' + e.o);
    return out;
  }
  function render() {
    var all = getFiltered();
    var pages = Math.max(1, Math.ceil(all.length / PER));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * PER;
    var pageItems = all.slice(start, start + PER);
    if (!all.length) {
      listEl.innerHTML = '<div class="vocab-empty"><b>No words found.</b><span>Try a different spelling, Chinese character or filter.</span></div>';
    } else {
      listEl.innerHTML = pageItems.map(function (item) {
        var e = item.raw;
        var tags = levelLabel(e).map(function (t) { return '<span class="vocab-tag level">' + escapeHtml(t) + '</span>'; });
        if (e.pos) tags.push('<span class="vocab-tag">' + escapeHtml(e.pos) + '</span>');
        (e.t || []).slice(0, 2).forEach(function (id) {
          if (topicNames[id]) tags.push('<span class="vocab-tag topic">' + escapeHtml(topicNames[id]) + '</span>');
        });
        var ex = e.ex && e.ex.z ? '<div class="vocab-ex"><b>' + escapeHtml(e.ex.z) + '</b><span class="vocab-ex-py">' + escapeHtml(e.ex.p || '') + '</span><span class="vocab-ex-en">' + escapeHtml(e.ex.e || '') + '</span></div>' : '';
        return '<article class="vocab-item">' +
          '<div class="vocab-main"><div class="vocab-zh">' + escapeHtml(e.z) + '</div><div class="vocab-py">' + escapeHtml(e.p || '') + '</div></div>' +
          '<div class="vocab-def"><div class="vocab-en">' + escapeHtml(e.e || '') + '</div>' +
          '<div class="vocab-tags">' + tags.join('') + '</div>' + ex + '</div></article>';
      }).join('');
    }
    var shownFrom = all.length ? start + 1 : 0;
    var shownTo = Math.min(start + PER, all.length);
    countEl.textContent = all.length === entries.length ? 'Showing ' + shownFrom + '–' + shownTo + ' of ' + entries.length + ' words' : all.length + ' word' + (all.length === 1 ? '' : 's') + ' found · showing ' + shownFrom + '–' + shownTo;
    pageInfoEl.textContent = 'Page ' + state.page + ' of ' + pages;
    prevEl.disabled = state.page <= 1;
    nextEl.disabled = state.page >= pages;
  }
  var timer;
  searchEl.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { state.q = searchEl.value; state.page = 1; render(); }, 120);
  });
  levelEl.addEventListener('change', function () { state.level = levelEl.value; state.page = 1; render(); });
  topicEl.addEventListener('change', function () { state.topic = topicEl.value; state.page = 1; render(); });
  resetEl.addEventListener('click', function () { searchEl.value = ''; levelEl.value = ''; topicEl.value = ''; state.q = ''; state.level = ''; state.topic = ''; state.page = 1; render(); });
  prevEl.addEventListener('click', function () { if (state.page > 1) { state.page--; render(); document.querySelector('.vocab-tools').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  nextEl.addEventListener('click', function () { var pages = Math.max(1, Math.ceil(getFiltered().length / PER)); if (state.page < pages) { state.page++; render(); document.querySelector('.vocab-tools').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  render();
})();
