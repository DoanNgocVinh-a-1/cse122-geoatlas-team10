/* teacher-lesson-build.js — danh sách bài học, trình soạn gắn vùng/lớp, xem trước và lưu trữ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var composerEl = Geo.qs('#composer');
    var tableRoot = Geo.qs('#lesson-table');
    if (!composerEl || !tableRoot) return;

    var lessons = [], regions = [], layers = [];
    var selectedId = '';
    var table = null;
    var presetRegion = new URLSearchParams(location.search).get('region') || '';

    function regionOf(id) { return regions.filter(function (r) { return r.id === id; })[0]; }
    function lessonOf(id) { return lessons.filter(function (l) { return l.id === id; })[0]; }
    function layerNames(ids) {
      return layers.filter(function (l) { return (ids || []).indexOf(l.id) !== -1; }).map(function (l) { return l.name; });
    }

    function fillFilters() {
      var filter = Geo.qs('#lesson-region-filter');
      var current = filter.value;
      filter.innerHTML = '<option value="">Tất cả vùng</option>' + regions.map(function (r) {
        return '<option value="' + r.id + '">' + Geo.esc(r.name) + '</option>';
      }).join('');
      filter.value = current;
      if (filter.value !== current) filter.value = '';
    }

    function buildTable() {
      if (table) return;
      table = Geo.Table({
        root: tableRoot,
        entity: 'lessons',
        includeArchived: true,
        search: '#lesson-search',
        count: '#lesson-count',
        pager: '#lesson-pager',
        searchIn: ['title', 'summary', 'content'],
        sort: 'updatedAt',
        dir: 'desc',
        caption: 'Danh sách bài học',
        filters: [
          { el: '#lesson-status', key: 'status' },
          { el: '#lesson-region-filter', key: 'regionId' }
        ],
        columns: [
          {
            key: 'title', label: 'Bài học', render: function (l) {
              return '<div><div class="cell-main">' + Geo.esc(l.title) + '</div><div class="cell-sub">' + Geo.esc(l.summary) + '</div></div>';
            }
          },
          { key: 'regionId', label: 'Vùng', sortable: false, render: function (l) { var r = regionOf(l.regionId); return Geo.esc(r ? r.name : '—'); } },
          { key: 'layerIds', label: 'Lớp', sortable: false, render: function (l) { return '<span class="badge badge--muted">' + (l.layerIds || []).length + ' lớp</span>'; } },
          { key: 'status', label: 'Trạng thái', render: function (l) { return Geo.statusBadge(l.status); } },
          { key: 'updatedAt', label: 'Cập nhật', render: function (l) { return Geo.dateTime(l.updatedAt); } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, class: 'cell-actions', render: function (l) {
              if (l.status === 'archived') return '<span class="small muted">Đã lưu trữ</span>';
              return '<div class="table-actions"><button class="icon-btn" type="button" data-action="edit" aria-label="Sửa ' + Geo.esc(l.title) + '">' + Geo.icon('pencil', 16) + '</button></div>';
            }
          }
        ],
        empty: {
          icon: 'book', title: 'Chưa có bài học', text: 'Soạn bài đầu tiên để gắn với bản đồ.',
          actionLabel: 'Soạn bài mới', onAction: function () { selectLesson(''); }
        },
        onAction: function (action, row) {
          if (action === 'edit') selectLesson(row.id);
        }
      });
    }

    function composerHTML(lesson) {
      var editing = !!lesson;
      var regionId = lesson ? lesson.regionId : (presetRegion || '');
      var regionOptions = regions.filter(function (r) { return r.status !== 'archived' || (editing && r.id === lesson.regionId); })
        .map(function (r) {
          return '<option value="' + r.id + '"' + (r.id === regionId ? ' selected' : '') + '>' + Geo.esc(r.name) + '</option>';
        }).join('');
      var checked = lesson ? (lesson.layerIds || []) : [];
      var checks = layers.map(function (layer) {
        return '<label class="check-row"><input type="checkbox" name="lesson-layer" value="' + layer.id + '"' +
          (checked.indexOf(layer.id) !== -1 ? ' checked' : '') + '>' + Geo.esc(layer.name) + '</label>';
      }).join('');
      var status = lesson ? lesson.status : 'draft';
      return '<form id="lesson-form" novalidate>' +
        '<div class="between mb-3"><span class="small muted">' + (editing ? 'Đang sửa: ' + Geo.esc(lesson.title) : 'Bài mới chưa lưu') + '</span>' +
        (editing ? '<span class="badge badge--muted">' + Geo.esc(lesson.id) + '</span>' : '') + '</div>' +
        '<div class="field"><label for="lc-title">Tiêu đề bài học</label><input class="input" id="lc-title" value="' + (editing ? Geo.esc(lesson.title) : '') + '"></div>' +
        '<div class="form-grid">' +
        '<div class="field"><label for="lc-region">Vùng địa lý</label><select class="select" id="lc-region"><option value="">Chọn vùng</option>' + regionOptions + '</select></div>' +
        '<div class="field"><label for="lc-status">Trạng thái</label><select class="select" id="lc-status">' +
        '<option value="draft"' + (status === 'draft' ? ' selected' : '') + '>Nháp</option>' +
        '<option value="published"' + (status === 'published' ? ' selected' : '') + '>Xuất bản</option>' +
        '</select></div>' +
        '</div>' +
        '<div class="field"><span class="label">Lớp chuyên đề gắn kèm</span><div class="check-grid">' + checks + '</div></div>' +
        '<div class="field"><label for="lc-summary">Tóm tắt</label><input class="input" id="lc-summary" value="' + (editing ? Geo.esc(lesson.summary) : '') + '" placeholder="Một câu mô tả trọng tâm bài học"></div>' +
        '<div class="field"><label for="lc-content">Nội dung bài học</label><textarea class="textarea" id="lc-content" rows="10" placeholder="Mỗi đoạn cách nhau một dòng trống...">' + (editing ? Geo.esc(lesson.content) : '') + '</textarea><span class="hint">Tối thiểu 40 ký tự.</span></div>' +
        '<div class="flex flex-wrap mt-4">' +
        '<button class="btn btn--primary" type="submit">' + (editing ? 'Lưu thay đổi' : 'Lưu bài học') + '</button>' +
        '<button class="btn" type="button" data-preview>Xem trước</button>' +
        (editing ? '<button class="btn btn--outline-danger" type="button" data-archive-lesson>Lưu trữ</button>' : '') +
        '<button class="btn btn--ghost" type="button" data-new-lesson>Soạn bài mới</button>' +
        '</div></form>';
    }

    function renderComposer() {
      var lesson = lessonOf(selectedId);
      composerEl.innerHTML = composerHTML(lesson || null);
    }

    function selectLesson(id) {
      selectedId = id || '';
      renderComposer();
      var title = Geo.qs('#lc-title', composerEl);
      if (title) {
        composerEl.closest('section').scrollIntoView({ block: 'start' });
        title.focus();
      }
    }

    function readForm() {
      var title = Geo.qs('#lc-title', composerEl);
      var region = Geo.qs('#lc-region', composerEl);
      var summary = Geo.qs('#lc-summary', composerEl);
      var content = Geo.qs('#lc-content', composerEl);
      var status = Geo.qs('#lc-status', composerEl);
      var checked = Geo.qsa('input[name="lesson-layer"]:checked', composerEl).map(function (i) { return i.value; });
      return { title: title, region: region, summary: summary, content: content, status: status, layerIds: checked, firstLayer: Geo.qs('input[name="lesson-layer"]', composerEl) };
    }

    function save() {
      var f = readForm();
      [f.title, f.region, f.summary, f.content].forEach(Geo.clearFieldError);
      var ok = true;
      if (!f.title.value.trim()) { Geo.fieldError(f.title, 'Vui lòng nhập tiêu đề.'); ok = false; }
      if (!f.region.value) { Geo.fieldError(f.region, 'Vui lòng chọn vùng.'); ok = false; }
      if (f.content.value.trim().length < 40) { Geo.fieldError(f.content, 'Nội dung cần ít nhất 40 ký tự.'); ok = false; }
      if (!f.layerIds.length) { Geo.fieldError(f.firstLayer, 'Chọn ít nhất một lớp chuyên đề.'); ok = false; }
      if (!ok) return;
      var payload = {
        title: f.title.value.trim(),
        regionId: f.region.value,
        layerIds: f.layerIds,
        summary: f.summary.value.trim(),
        content: f.content.value.trim(),
        status: f.status.value,
        updatedAt: new Date().toISOString()
      };
      var lesson = lessonOf(selectedId);
      var btn = Geo.qs('#lesson-form [type="submit"]', composerEl);
      Geo.setBusy(btn, true, 'Đang lưu...');
      var req = lesson ? GeoAPI.update('lessons', lesson.id, payload) : GeoAPI.create('lessons', payload);
      req.then(function (saved) {
        selectedId = saved.id;
        Geo.toast(lesson ? 'Đã cập nhật bài học.' : 'Đã tạo bài học mới.');
        return loadLookups().then(function () {
          if (table) table.reload();
          renderComposer();
        });
      }).catch(function (err) {
        Geo.setBusy(btn, false);
        Geo.toast(err.message, 'error');
      });
    }

    function preview() {
      var f = readForm();
      var region = regionOf(f.region.value);
      var layerText = layerNames(f.layerIds).join(', ') || 'Chưa chọn lớp';
      var paragraphs = f.content.value.trim() ? f.content.value.trim().split(/\n\s*\n/).map(function (p) {
        return '<p>' + Geo.esc(p).replace(/\n/g, '<br>') + '</p>';
      }).join('') : '<p class="muted">Chưa có nội dung.</p>';
      Geo.openModal({
        title: 'Xem trước bài học',
        size: 'lg',
        body: '<h2 class="section-title">' + Geo.esc(f.title.value || 'Bài học chưa đặt tên') + '</h2>' +
          '<p class="small muted mb-4">' + Geo.esc(region ? region.name : 'Chưa chọn vùng') + ' · ' + Geo.esc(layerText) + ' · ' + (f.status.value === 'published' ? 'Xuất bản' : 'Nháp') + '</p>' +
          '<div class="grid-12"><div class="col-7 prose">' + (f.summary.value ? '<p><strong>' + Geo.esc(f.summary.value) + '</strong></p>' : '') + paragraphs + '</div>' +
          '<div class="col-5"><div class="map-canvas">' + GeoMapSVG.render({ activeId: f.region.value, labels: true, pins: false }) + '</div></div></div>',
        footer: '<button class="btn" type="button" data-modal-close>Đóng</button>'
      });
    }

    function archive() {
      var lesson = lessonOf(selectedId);
      if (!lesson) return;
      Geo.confirm({
        title: 'Lưu trữ bài học?',
        message: 'Bài “' + lesson.title + '” sẽ bị ẩn khỏi danh sách học sinh. Câu quiz và bài tập liên quan vẫn được giữ để đối soát.',
        confirmLabel: 'Lưu trữ',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        GeoAPI.archive('lessons', lesson.id).then(function () {
          selectedId = '';
          Geo.toast('Đã lưu trữ bài học.');
          return loadLookups().then(function () {
            if (table) table.reload();
            renderComposer();
          });
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      });
    }

    composerEl.addEventListener('submit', function (e) {
      if (e.target.id !== 'lesson-form') return;
      e.preventDefault();
      save();
    });

    composerEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-preview]')) { preview(); return; }
      if (e.target.closest('[data-archive-lesson]')) { archive(); return; }
      if (e.target.closest('[data-new-lesson]')) { selectLesson(''); }
    });

    Geo.qs('#new-lesson').addEventListener('click', function () { selectLesson(''); });

    function loadLookups() {
      return Promise.all([
        GeoAPI.all('lessons', { includeArchived: true, sort: 'updatedAt', dir: 'desc' }),
        GeoAPI.all('regions', { includeArchived: true, sort: 'name' }),
        GeoAPI.all('mapLayers', { sort: 'id' })
      ]).then(function (res) {
        lessons = res[0].items;
        regions = res[1].items;
        layers = res[2].items;
        fillFilters();
      });
    }

    function load() {
      composerEl.innerHTML = '<div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line" style="height:160px"></div></div>';
      loadLookups().then(function () {
        buildTable();
        var param = new URLSearchParams(location.search).get('lesson');
        if (param && lessons.some(function (l) { return l.id === param; })) selectedId = param;
        renderComposer();
      }).catch(function (err) {
        composerEl.innerHTML = Geo.errorHTML(err.message);
        tableRoot.innerHTML = Geo.errorHTML(err.message);
        var retry = composerEl.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
      });
    }

    load();
  });
})();
