/* teacher-region-manage.js — CRUD vùng địa lý và địa danh, lưu trữ có xác nhận */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var regionRoot = Geo.qs('#region-table');
    var placeRoot = Geo.qs('#place-table');
    if (!regionRoot) return;

    var regions = [], places = [];
    var regionTable = null, placeTable = null;

    function activeRegions() {
      return regions.filter(function (r) { return r.status !== 'archived'; });
    }
    function regionName(id) {
      var r = regions.filter(function (x) { return x.id === id; })[0];
      return r ? r.name : '—';
    }

    function fillRegionFilter() {
      var sel = Geo.qs('#place-region');
      var current = sel.value;
      sel.innerHTML = '<option value="">Tất cả vùng</option>' + regions.map(function (r) {
        return '<option value="' + r.id + '">' + Geo.esc(r.name) + (r.status === 'archived' ? ' (đã lưu trữ)' : '') + '</option>';
      }).join('');
      sel.value = current;
      if (sel.value !== current) sel.value = '';
    }

    function buildTables() {
      if (regionTable) {
        regionTable.reload();
        placeTable.reload();
        return;
      }
      fillRegionFilter();
      regionTable = Geo.Table({
        root: regionRoot,
        entity: 'regions',
        includeArchived: true,
        search: '#region-search',
        count: '#region-count',
        pager: '#region-pager',
        searchIn: ['name', 'terrain', 'economy'],
        sort: 'name',
        caption: 'Danh sách vùng địa lý',
        filters: [{ el: '#region-status', key: 'status' }],
        columns: [
          {
            key: 'name', label: 'Vùng', render: function (r) {
              return '<div><div class="cell-main">' + Geo.esc(r.name) + '</div><div class="cell-sub">' + Geo.esc(r.terrain) + '</div></div>';
            }
          },
          { key: 'area', label: 'Diện tích', render: function (r) { return Geo.num(r.area) + ' km²'; } },
          { key: 'pop', label: 'Dân số', render: function (r) { return Geo.num(r.pop) + ' người'; } },
          { key: 'landmarkCount', label: 'Địa danh', render: function (r) { return Geo.num(r.landmarkCount) + ' điểm'; } },
          { key: 'status', label: 'Trạng thái', render: function (r) { return Geo.statusBadge(r.status); } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, class: 'cell-actions', render: function (r) {
              return '<div class="table-actions">' +
                '<button class="icon-btn" type="button" data-action="edit" aria-label="Sửa ' + Geo.esc(r.name) + '">' + Geo.icon('pencil', 16) + '</button>' +
                (r.status === 'archived' ? '' : '<button class="icon-btn" type="button" data-action="archive" aria-label="Lưu trữ ' + Geo.esc(r.name) + '">' + Geo.icon('archive', 16) + '</button>') +
                '</div>';
            }
          }
        ],
        empty: { icon: 'map', title: 'Chưa có vùng', text: 'Thêm vùng đầu tiên để bắt đầu dựng bản đồ.' },
        onAction: function (action, row) {
          if (action === 'edit') openRegionForm(row);
          if (action === 'archive') archiveRegion(row);
        }
      });
      placeTable = Geo.Table({
        root: placeRoot,
        entity: 'places',
        includeArchived: true,
        search: '#place-search',
        count: '#place-count',
        pager: '#place-pager',
        searchIn: ['name', 'type', 'desc'],
        sort: 'name',
        caption: 'Danh sách địa danh trên bản đồ',
        filters: [{ el: '#place-region', key: 'regionId' }],
        columns: [
          {
            key: 'name', label: 'Địa danh', render: function (p) {
              return '<div><div class="cell-main">' + Geo.esc(p.name) + '</div><div class="cell-sub">' + Geo.esc(p.desc) + '</div></div>';
            }
          },
          { key: 'regionId', label: 'Vùng', sortable: false, render: function (p) { return Geo.esc(regionName(p.regionId)); } },
          { key: 'type', label: 'Loại', render: function (p) { return '<span class="badge badge--muted">' + Geo.esc(p.type) + '</span>'; } },
          { key: 'x', label: 'Toạ độ', render: function (p) { return 'x ' + p.x + ' · y ' + p.y; } },
          { key: 'status', label: 'Trạng thái', render: function (p) { return p.status === 'archived' ? Geo.statusBadge('archived') : Geo.statusBadge('active'); } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, class: 'cell-actions', render: function (p) {
              return '<div class="table-actions">' +
                '<button class="icon-btn" type="button" data-action="edit" aria-label="Sửa ' + Geo.esc(p.name) + '">' + Geo.icon('pencil', 16) + '</button>' +
                (p.status === 'archived' ? '' : '<button class="icon-btn" type="button" data-action="archive" aria-label="Lưu trữ ' + Geo.esc(p.name) + '">' + Geo.icon('archive', 16) + '</button>') +
                '</div>';
            }
          }
        ],
        empty: { icon: 'pin', title: 'Chưa có địa danh', text: 'Thêm địa danh để ghim lên bản đồ.' },
        onAction: function (action, row) {
          if (action === 'edit') openPlaceForm(row);
          if (action === 'archive') archivePlace(row);
        }
      });
    }

    function refreshLookups() {
      return Promise.all([
        GeoAPI.all('regions', { includeArchived: true, sort: 'name' }),
        GeoAPI.all('places', { includeArchived: true, sort: 'name' })
      ]).then(function (res) {
        regions = res[0].items;
        places = res[1].items;
        fillRegionFilter();
      });
    }

    function refreshAll() {
      refreshLookups().then(function () {
        regionTable.reload();
        placeTable.reload();
      }).catch(function (err) { Geo.toast(err.message, 'error'); });
    }

    /* ---------- Vùng ---------- */
    function openRegionForm(row) {
      var editing = !!row;
      var body = '<form id="region-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="field field--full"><label for="rf-name">Tên vùng</label><input class="input" id="rf-name" required value="' + (editing ? Geo.esc(row.name) : '') + '"></div>' +
        '<div class="field"><label for="rf-area">Diện tích (km²)</label><input class="input" id="rf-area" type="number" min="1" step="1" value="' + (editing ? row.area : '') + '"></div>' +
        '<div class="field"><label for="rf-pop">Dân số (người)</label><input class="input" id="rf-pop" type="number" min="0" step="1" value="' + (editing ? row.pop : '') + '"></div>' +
        '<div class="field field--full"><label for="rf-terrain">Địa hình</label><input class="input" id="rf-terrain" value="' + (editing ? Geo.esc(row.terrain) : '') + '"></div>' +
        '<div class="field field--full"><label for="rf-climate">Khí hậu</label><input class="input" id="rf-climate" value="' + (editing ? Geo.esc(row.climate) : '') + '"></div>' +
        '<div class="field field--full"><label for="rf-economy">Kinh tế</label><input class="input" id="rf-economy" value="' + (editing ? Geo.esc(row.economy) : '') + '"></div>' +
        '</div></form>';
      Geo.openModal({
        title: editing ? 'Sửa vùng địa lý' : 'Thêm vùng địa lý',
        body: body,
        footer: '<button class="btn" type="button" data-modal-close>Huỷ</button>' +
          '<button class="btn btn--primary" type="submit" form="region-form">' + (editing ? 'Lưu thay đổi' : 'Thêm vùng') + '</button>',
        onMount: function (modal, close) {
          var form = Geo.qs('#region-form', modal);
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = Geo.qs('#rf-name', form), area = Geo.qs('#rf-area', form), pop = Geo.qs('#rf-pop', form);
            var terrain = Geo.qs('#rf-terrain', form), climate = Geo.qs('#rf-climate', form), economy = Geo.qs('#rf-economy', form);
            [name, area, pop, terrain, climate, economy].forEach(Geo.clearFieldError);
            var ok = true;
            if (!name.value.trim()) { Geo.fieldError(name, 'Vui lòng nhập tên vùng.'); ok = false; }
            if (!area.value || Number(area.value) <= 0) { Geo.fieldError(area, 'Diện tích phải lớn hơn 0.'); ok = false; }
            if (pop.value === '' || Number(pop.value) < 0) { Geo.fieldError(pop, 'Dân số không được âm.'); ok = false; }
            if (!ok) return;
            var payload = {
              name: name.value.trim(), area: Number(area.value), pop: Number(pop.value),
              terrain: terrain.value.trim(), climate: climate.value.trim(), economy: economy.value.trim()
            };
            var btn = modal.querySelector('[form="region-form"]');
            Geo.setBusy(btn, true, 'Đang lưu...');
            var req = editing
              ? GeoAPI.update('regions', row.id, payload)
              : GeoAPI.create('regions', Object.assign({ landmarkCount: 0, status: 'active' }, payload));
            req.then(function () {
              close();
              Geo.toast(editing ? 'Đã cập nhật vùng.' : 'Đã thêm vùng mới.');
              refreshAll();
            }).catch(function (err) {
              Geo.setBusy(btn, false);
              Geo.toast(err.message, 'error');
            });
          });
        }
      });
    }

    function archiveRegion(row) {
      var count = places.filter(function (p) { return p.regionId === row.id && p.status !== 'archived'; }).length;
      Geo.confirm({
        title: 'Lưu trữ vùng?',
        message: 'Vùng “' + row.name + '” sẽ bị ẩn khỏi bản đồ học sinh' +
          (count ? ' cùng ' + count + ' địa danh trực thuộc' : '') + '. Dữ liệu vẫn được giữ để đối soát.',
        confirmLabel: 'Lưu trữ',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        var targets = places.filter(function (p) { return p.regionId === row.id && p.status !== 'archived'; });
        Promise.all(targets.map(function (p) { return GeoAPI.archive('places', p.id); }))
          .then(function () { return GeoAPI.archive('regions', row.id); })
          .then(function () {
            Geo.toast('Đã lưu trữ vùng và địa danh liên quan.');
            refreshAll();
          }).catch(function (err) { Geo.toast(err.message, 'error'); });
      });
    }

    /* ---------- Địa danh ---------- */
    function openPlaceForm(row) {
      var editing = !!row;
      var options = regions.filter(function (r) { return r.status !== 'archived' || (editing && r.id === row.regionId); })
        .map(function (r) {
          return '<option value="' + r.id + '"' + (editing && row.regionId === r.id ? ' selected' : '') + '>' + Geo.esc(r.name) + '</option>';
        }).join('');
      var body = '<form id="place-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="field field--full"><label for="pf-name">Tên địa danh</label><input class="input" id="pf-name" required value="' + (editing ? Geo.esc(row.name) : '') + '"></div>' +
        '<div class="field"><label for="pf-region">Thuộc vùng</label><select class="select" id="pf-region"><option value="">Chọn vùng</option>' + options + '</select></div>' +
        '<div class="field"><label for="pf-type">Loại địa danh</label><input class="input" id="pf-type" placeholder="Thành phố, Di sản..." value="' + (editing ? Geo.esc(row.type) : '') + '"></div>' +
        '<div class="field"><label for="pf-x">Toạ độ x (0–640)</label><input class="input" id="pf-x" type="number" min="0" max="640" step="1" value="' + (editing ? row.x : '') + '"></div>' +
        '<div class="field"><label for="pf-y">Toạ độ y (0–720)</label><input class="input" id="pf-y" type="number" min="0" max="720" step="1" value="' + (editing ? row.y : '') + '"></div>' +
        '<div class="field field--full"><label for="pf-desc">Mô tả ngắn</label><textarea class="textarea" id="pf-desc" rows="3">' + (editing ? Geo.esc(row.desc) : '') + '</textarea></div>' +
        '</div></form>';
      Geo.openModal({
        title: editing ? 'Sửa địa danh' : 'Thêm địa danh',
        body: body,
        footer: '<button class="btn" type="button" data-modal-close>Huỷ</button>' +
          '<button class="btn btn--primary" type="submit" form="place-form">' + (editing ? 'Lưu thay đổi' : 'Thêm địa danh') + '</button>',
        onMount: function (modal, close) {
          var form = Geo.qs('#place-form', modal);
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = Geo.qs('#pf-name', form), region = Geo.qs('#pf-region', form), type = Geo.qs('#pf-type', form);
            var x = Geo.qs('#pf-x', form), y = Geo.qs('#pf-y', form), desc = Geo.qs('#pf-desc', form);
            [name, region, type, x, y, desc].forEach(Geo.clearFieldError);
            var ok = true;
            if (!name.value.trim()) { Geo.fieldError(name, 'Vui lòng nhập tên địa danh.'); ok = false; }
            if (!region.value) { Geo.fieldError(region, 'Vui lòng chọn vùng.'); ok = false; }
            if (!type.value.trim()) { Geo.fieldError(type, 'Vui lòng nhập loại địa danh.'); ok = false; }
            if (x.value === '' || Number(x.value) < 0 || Number(x.value) > 640) { Geo.fieldError(x, 'Toạ độ x trong khoảng 0–640.'); ok = false; }
            if (y.value === '' || Number(y.value) < 0 || Number(y.value) > 720) { Geo.fieldError(y, 'Toạ độ y trong khoảng 0–720.'); ok = false; }
            if (!ok) return;
            var payload = {
              name: name.value.trim(), regionId: region.value, type: type.value.trim(),
              x: Number(x.value), y: Number(y.value), desc: desc.value.trim()
            };
            var btn = modal.querySelector('[form="place-form"]');
            Geo.setBusy(btn, true, 'Đang lưu...');
            var req = editing ? GeoAPI.update('places', row.id, payload) : GeoAPI.create('places', Object.assign({ status: 'active' }, payload));
            req.then(function () {
              var jobs = [];
              if (!editing) {
                var target = regions.filter(function (r) { return r.id === payload.regionId; })[0];
                if (target) jobs.push(GeoAPI.update('regions', target.id, { landmarkCount: (target.landmarkCount || 0) + 1 }));
              } else if (row.regionId !== payload.regionId) {
                var oldR = regions.filter(function (r) { return r.id === row.regionId; })[0];
                var newR = regions.filter(function (r) { return r.id === payload.regionId; })[0];
                if (oldR) jobs.push(GeoAPI.update('regions', oldR.id, { landmarkCount: Math.max(0, (oldR.landmarkCount || 0) - 1) }));
                if (newR) jobs.push(GeoAPI.update('regions', newR.id, { landmarkCount: (newR.landmarkCount || 0) + 1 }));
              }
              return Promise.all(jobs);
            }).then(function () {
              close();
              Geo.toast(editing ? 'Đã cập nhật địa danh.' : 'Đã thêm địa danh.');
              refreshAll();
            }).catch(function (err) {
              Geo.setBusy(btn, false);
              Geo.toast(err.message, 'error');
            });
          });
        }
      });
    }

    function archivePlace(row) {
      Geo.confirm({
        title: 'Lưu trữ địa danh?',
        message: 'Địa danh “' + row.name + '” sẽ bị ẩn khỏi bản đồ và danh sách. Bạn có thể xem lại trong bộ lọc “Đã lưu trữ”.',
        confirmLabel: 'Lưu trữ',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        GeoAPI.archive('places', row.id).then(function () {
          var parent = regions.filter(function (r) { return r.id === row.regionId; })[0];
          if (parent) {
            return GeoAPI.update('regions', parent.id, { landmarkCount: Math.max(0, (parent.landmarkCount || 0) - 1) });
          }
        }).then(function () {
          Geo.toast('Đã lưu trữ địa danh.');
          refreshAll();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      });
    }

    /* ---------- Tabs & khởi động ---------- */
    var tabs = [Geo.qs('#tab-regions'), Geo.qs('#tab-places')];
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          var selected = t === tab;
          t.setAttribute('aria-selected', selected ? 'true' : 'false');
          Geo.qs('#' + t.getAttribute('aria-controls')).hidden = !selected;
        });
      });
    });

    Geo.qs('#add-region').addEventListener('click', function () { openRegionForm(null); });
    Geo.qs('#add-place').addEventListener('click', function () { openPlaceForm(null); });

    function load() {
      regionRoot.innerHTML = '<div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      placeRoot.innerHTML = '<div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      refreshLookups().then(function () {
        buildTables();
      }).catch(function (err) {
        var html = Geo.errorHTML(err.message);
        regionRoot.innerHTML = html;
        placeRoot.innerHTML = html;
        [regionRoot, placeRoot].forEach(function (root) {
          var btn = root.querySelector('[data-retry]');
          if (btn) btn.addEventListener('click', load);
        });
      });
    }

    load();
  });
})();
