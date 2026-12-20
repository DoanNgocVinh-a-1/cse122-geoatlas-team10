/* student-textbook.js — mỗi bài giáo trình là một trang riêng (?bai=l1…l8) */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var bodyEl = Geo.qs('#textbook-body');
    if (!bodyEl) return;
    var tocEl = Geo.qs('#toc');
    var countEl = Geo.qs('#toc-count');

    var regions = [];
    var lessons = [];

    function regionOf(id) {
      return regions.filter(function (r) { return r.id === id; })[0];
    }

    function regionOrder(id) {
      for (var i = 0; i < regions.length; i++) {
        if (regions[i].id === id) return i;
      }
      return regions.length;
    }

    function anchorOf(lesson) { return 'bai-' + lesson.id; }

    function lessonHref(lesson) { return '?bai=' + encodeURIComponent(lesson.id); }

    function requestedId() {
      var match = /[?&]bai=([^&#]+)/.exec(location.search || '');
      if (match) return decodeURIComponent(match[1]);
      if (location.hash.indexOf('#bai-') === 0) return location.hash.slice(5);
      return '';
    }

    function currentIndex() {
      var id = requestedId();
      for (var i = 0; i < lessons.length; i++) {
        if (lessons[i].id === id) return i;
      }
      return 0;
    }

    function renderToc(activeId) {
      if (!lessons.length) {
        countEl.textContent = 'Chưa có bài nào.';
        tocEl.innerHTML = '';
        return;
      }
      var regionCount = {};
      lessons.forEach(function (lesson) { regionCount[lesson.regionId] = true; });
      countEl.textContent = Geo.num(lessons.length) + ' bài · ' +
        Geo.num(Object.keys(regionCount).length) + ' vùng';
      tocEl.innerHTML = lessons.map(function (lesson, index) {
        var region = regionOf(lesson.regionId);
        return '<a class="toc-link" href="' + lessonHref(lesson) + '"' +
          (lesson.id === activeId ? ' aria-current="page"' : '') + '>' +
          '<span class="toc-index">' + (index + 1 < 10 ? '0' : '') + (index + 1) + '</span>' +
          '<span class="toc-text">' + Geo.esc(lesson.title) +
          '<span class="toc-region">' + Geo.esc(region ? region.name : '') + '</span></span></a>';
      }).join('');
    }

    function renderChapter(index) {
      if (!lessons.length) {
        bodyEl.innerHTML = Geo.emptyHTML({
          icon: 'book', title: 'Chưa có bài nào được xuất bản',
          text: 'Giáo trình sẽ xuất hiện khi giáo viên xuất bản bài học.', actionLabel: 'Xem bản đồ', href: 'student-map.html'
        });
        bodyEl.removeAttribute('aria-busy');
        return;
      }
      var lesson = lessons[index];
      var region = regionOf(lesson.regionId);
      var prev = lessons[index - 1];
      var next = lessons[index + 1];
      bodyEl.innerHTML = '<article class="card chapter" id="' + anchorOf(lesson) + '" aria-labelledby="' + anchorOf(lesson) + '-title">' +
        '<div class="between mb-2 chapter-meta">' +
        '<span class="badge badge--muted">Bài ' + (index + 1) + (region ? ' · ' + Geo.esc(region.name) : '') + '</span>' +
        '<span class="small muted">Cập nhật ' + Geo.date(lesson.updatedAt) + '</span>' +
        '</div>' +
        '<h2 class="chapter-title" id="' + anchorOf(lesson) + '-title">' + Geo.esc(lesson.title) + '</h2>' +
        '<p class="chapter-summary">' + Geo.esc(lesson.summary) + '</p>' +
        '<div class="chapter-actions chapter-actions--top mb-4">' +
        '<a class="btn btn--primary btn--sm" href="student-map.html?region=' + encodeURIComponent(lesson.regionId) + '">Mở bản đồ vùng</a>' +
        '<a class="btn btn--secondary btn--sm" href="student-layers.html?region=' + encodeURIComponent(lesson.regionId) + '">Lớp chuyên đề</a>' +
        '</div>' +
        '<div class="prose">' + Geo.lessonHTML(lesson.content) + '</div>' +
        '<div class="chapter-actions">' +
        '<a class="btn btn--secondary btn--sm" href="student-map.html?region=' + encodeURIComponent(lesson.regionId) + '">Xem trên bản đồ</a>' +
        '<a class="btn btn--secondary btn--sm" href="student-layers.html?region=' + encodeURIComponent(lesson.regionId) + '">Lớp chuyên đề</a>' +
        '<a class="btn btn--primary btn--sm" href="student-quiz.html">Ôn tập bằng quiz</a>' +
        '</div>' +
        '</article>' +
        '<nav class="chapter-nav" aria-label="Chuyển bài">' +
        (prev ? '<a class="btn btn--secondary btn--sm" href="' + lessonHref(prev) + '">← Bài trước</a>' : '<span></span>') +
        '<span class="chapter-nav__pos">Bài ' + (index + 1) + ' / ' + lessons.length + '</span>' +
        (next ? '<a class="btn btn--secondary btn--sm" href="' + lessonHref(next) + '">Bài sau →</a>' : '<span></span>') +
        '</nav>';
      document.title = 'Bài ' + (index + 1) + ': ' + lesson.title + ' · Giáo trình · GeoAtlas';
      bodyEl.removeAttribute('aria-busy');
    }

    function load() {
      bodyEl.innerHTML = Geo.skeletonHTML(4, 3);
      Promise.all([
        GeoAPI.all('regions'),
        GeoAPI.all('lessons', { where: { status: 'published' } })
      ]).then(function (res) {
        regions = res[0].items;
        lessons = res[1].items.slice().sort(function (a, b) {
          return regionOrder(a.regionId) - regionOrder(b.regionId) || String(a.id).localeCompare(String(b.id));
        });
        var index = currentIndex();
        renderToc(lessons[index] ? lessons[index].id : '');
        renderChapter(index);
      }).catch(function (err) {
        bodyEl.removeAttribute('aria-busy');
        bodyEl.innerHTML = Geo.errorHTML(err.message);
        var retry = bodyEl.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
        countEl.textContent = 'Không tải được mục lục.';
        tocEl.innerHTML = '';
      });
    }

    load();
  });
})();
