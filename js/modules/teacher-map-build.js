/* teacher-map-build.js — canvas đặt pin, gán lớp chuyên đề cho vùng và danh sách địa danh */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var mapEl = Geo.qs('#build-map');
    var panelEl = Geo.qs('#builder-panel');
    var placeRoot = Geo.qs('#place-table');
    if (!mapEl || !panelEl) return;

    var regions = [], places = [], layers = [], layerData = [];
    var mode = '', selectedPlaceId = '', selectedRegionId = '';
    var draft = { x: null, y: null };
    var previewLayer = '';
    var table = null;

    var META = {
      climate: { unit: '°C', def: 25 },
      terrain: { unit: '%', def: 40 },
      population: { unit: 'người/km²', def: 300 },
      economy: { unit: 'triệu đồng', def: 100 }
    };

    function regionOf(id) { return regions.filter(function (r) { return r.id === id; })[0]; }
    function placeOf(id) { return places.filter(function (p) { return p.id === id; })[0]; }
    function layerOf(code) { return layers.filter(function (l) { return l.code === code; })[0]; }
    function dataRow(layerId, regionId) {
      return layerData.filter(function (d) { return d.layerId === layerId && d.regionId === regionId; })[0];
    }
    function activePlaces() { return places.filter(function (p) { return p.status !== 'archived'; }); }
    function unitOf(code) { return (META[code] || {}).unit || ''; }

    /* ---------- Bản đồ ---------- */
    function renderMap() {
      var pins = activePlaces().map(function (p) {
        return { id: p.id, name: p.name, type: p.type, x: p.x, y: p.y };
      });
      if (mode === 'new' && draft.x !== null) {
        pins.push({ id: '__new', name: 'Pin mới', type: 'Chưa lưu', x: draft.x, y: draft.y });
      }
      var overlays = [];
      var layer = layerOf(previewLayer);
      if (layer) {
        var rows = layerData.filter(function (d) { return d.layerId === layer.id && d.status !== 'archived'; });
        var nums = rows.map(function (d) { return d.value; });
        var min = nums.length ? Math.min.apply(null, nums) : 0;
        var max = nums.length ? Math.max.apply(null, nums) : 0;
        var opacity = {};
        rows.forEach(function (d) {
          var ratio = max === min ? 0.4 : (d.value - min) / (max - min);
          opacity[d.regionId] = Math.round((0.2 + ratio * 0.55) * 100) / 100;
        });
        overlays.push({ color: layer.color, opacity: opacity });
      }
      var selected = placeOf(selectedPlaceId);
      var activeRegion = mode === 'pin' && selected ? selected.regionId : (mode === 'region' ? selectedRegionId : '');
      mapEl.innerHTML = GeoMapSVG.render({ pins: pins, pinLabels: false, activeId: activeRegion, overlays: overlays });
    }

    function renderLegend() {
      var layer = layerOf(previewLayer);
      var legendEl = Geo.qs('#map-legend');
      if (!layer) {
        legendEl.textContent = 'Chọn một lớp để xem phân bố giá trị trên bản đồ.';
        return;
      }
      var rows = layerData.filter(function (d) { return d.layerId === layer.id && d.status !== 'archived'; });
      var nums = rows.map(function (d) { return d.value; });
      legendEl.innerHTML = '<span class="legend-item"><span class="legend-swatch" style="background:' + layer.color + '"></span>' +
        Geo.esc(layer.name) + ' · ' + (nums.length ? Geo.num(Math.min.apply(null, nums)) + '–' + Geo.num(Math.max.apply(null, nums)) + ' ' + Geo.esc(unitOf(layer.code)) : 'Chưa có dữ liệu') + '</span>';
    }

    /* ---------- Panel ---------- */
    function emptyPanel() {
      panelEl.innerHTML = '<div class="empty-state"><div class="empty-icon">' + Geo.icon('map', 48) + '</div>' +
        '<h3>Chọn vùng hoặc pin</h3><p>Chạm vào một vùng để gán lớp chuyên đề, chạm vào nền bản đồ để đặt pin mới.</p></div>';
    }

    function regionPanel() {
      var region = regionOf(selectedRegionId);
      if (!region) { emptyPanel(); return; }
      var rows = layers.map(function (layer) {
        var row = dataRow(layer.id, region.id);
        var active = !!row && row.status !== 'archived';
        var meta = META[layer.code] || {};
        return '<div class="layer-row"><span class="layer-swatch" style="background:' + layer.color + '"></span>' +
          '<div class="layer-info"><div class="layer-name">' + Geo.esc(layer.name) + '</div>' +
          '<div class="layer-meta">' + (active ? Geo.num(row.value) + ' ' + Geo.esc(meta.unit || '') : 'Chưa gán dữ liệu') + '</div></div>' +
          '<label class="switch"><input type="checkbox" data-assign-layer="' + layer.code + '"' + (active ? ' checked' : '') +
          ' aria-label="Gán lớp ' + Geo.esc(layer.name) + ' cho vùng"><span class="switch-track"></span></label></div>';
      }).join('');
      panelEl.innerHTML = '<div class="between mb-3"><div><h2>' + Geo.esc(region.name) + '</h2>' +
        '<p class="small muted">' + Geo.esc(region.terrain) + '</p></div>' + Geo.statusBadge(region.status) + '</div>' +
        '<dl class="detail-list"><div><dt>Diện tích</dt><dd>' + Geo.num(region.area) + ' km²</dd></div>' +
        '<div><dt>Dân số</dt><dd>' + Geo.num(region.pop) + ' người</dd></div>' +
        '<div><dt>Kinh tế</dt><dd>' + Geo.esc(region.economy) + '</dd></div></dl>' +
        '<h3 class="mt-5 mb-1">Lớp chuyên đề</h3><p class="small muted mb-2">Bật lớp để học sinh xem được dữ liệu của vùng.</p>' +
        '<div class="switch-list" id="layer-assign">' + rows + '</div>' +
        '<a class="btn btn--secondary btn--sm mt-4" href="teacher-lesson-build.html?region=' + encodeURIComponent(region.id) + '">Soạn bài cho vùng</a>';
    }

    function pinForm(place) {
      var editing = !!place;
      var currentRegion = editing ? place.regionId : (selectedRegionId || 'r1');
      var options = regions.filter(function (r) { return r.status !== 'archived' || (editing && r.id === place.regionId); })
        .map(function (r) {
          return '<option value="' + r.id + '"' + (r.id === currentRegion ? ' selected' : '') + '>' + Geo.esc(r.name) + '</option>';
        }).join('');
      var x = editing ? place.x : draft.x;
      var y = editing ? place.y : draft.y;
      return '<form id="pin-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="field field--full"><label for="bp-name">Tên địa danh</label><input class="input" id="bp-name" value="' + (editing ? Geo.esc(place.name) : '') + '" required></div>' +
        '<div class="field"><label for="bp-region">Thuộc vùng</label><select class="select" id="bp-region"><option value="">Chọn vùng</option>' + options + '</select></div>' +
        '<div class="field"><label for="bp-type">Loại địa danh</label><input class="input" id="bp-type" placeholder="Thành phố, Di sản..." value="' + (editing ? Geo.esc(place.type) : '') + '"></div>' +
        '<div class="field"><label for="bp-x">Toạ độ x (0–640)</label><input class="input" id="bp-x" type="number" min="0" max="640" step="1" value="' + x + '"></div>' +
        '<div class="field"><label for="bp-y">Toạ độ y (0–720)</label><input class="input" id="bp-y" type="number" min="0" max="720" step="1" value="' + y + '"></div>' +
        '<div class="field field--full"><label for="bp-desc">Mô tả ngắn</label><textarea class="textarea" id="bp-desc" rows="3">' + (editing ? Geo.esc(place.desc) : '') + '</textarea></div>' +
        '</div>' +
        '<div class="flex flex-wrap mt-4">' +
        '<button class="btn btn--primary" type="submit">' + (editing ? 'Lưu pin' : 'Tạo pin') + '</button>' +
        (editing ? '<button class="btn" type="button" data-goto-region>Gán lớp cho vùng</button>' +
          '<button class="btn btn--outline-danger" type="button" data-archive-pin>Lưu trữ</button>' : '') +
        '<button class="btn btn--ghost" type="button" data-cancel-pin>Huỷ</button>' +
        '</div></form>';
    }

    function renderPanel() {
      if (mode === 'region') { regionPanel(); return; }
      if (mode === 'pin') {
        var place = placeOf(selectedPlaceId);
        if (!place) { emptyPanel(); return; }
        var region = regionOf(place.regionId);
        panelEl.innerHTML = '<div class="between mb-3"><div><h2>' + Geo.esc(place.name) + '</h2>' +
          '<p class="small muted">' + Geo.esc(region ? region.name : 'Chưa rõ vùng') + ' · ' + Geo.esc(place.type) + '</p></div>' +
          Geo.statusBadge(place.status === 'archived' ? 'archived' : 'active') + '</div>' + pinForm(place);
        return;
      }
      if (mode === 'new') {
        panelEl.innerHTML = '<div class="mb-3"><h2>Pin mới</h2><p class="small muted">Toạ độ x ' + draft.x + ' · y ' + draft.y + '</p></div>' + pinForm(null);
        return;
      }
      emptyPanel();
    }

    /* ---------- Lưu pin ---------- */
    function savePin(form, place) {
      var editing = !!place;
      var name = Geo.qs('#bp-name', form), region = Geo.qs('#bp-region', form), type = Geo.qs('#bp-type', form);
      var x = Geo.qs('#bp-x', form), y = Geo.qs('#bp-y', form), desc = Geo.qs('#bp-desc', form);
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
      var btn = Geo.qs('#pin-form [type="submit"]', panelEl);
      Geo.setBusy(btn, true, 'Đang lưu...');
      var req = editing ? GeoAPI.update('places', place.id, payload) : GeoAPI.create('places', Object.assign({ status: 'active' }, payload));
      req.then(function (saved) {
        var jobs = [];
        if (!editing) {
          var target = regionOf(payload.regionId);
          if (target) jobs.push(GeoAPI.update('regions', target.id, { landmarkCount: (target.landmarkCount || 0) + 1 }));
        } else if (place.regionId !== payload.regionId) {
          var oldR = regionOf(place.regionId), newR = regionOf(payload.regionId);
          if (oldR) jobs.push(GeoAPI.update('regions', oldR.id, { landmarkCount: Math.max(0, (oldR.landmarkCount || 0) - 1) }));
          if (newR) jobs.push(GeoAPI.update('regions', newR.id, { landmarkCount: (newR.landmarkCount || 0) + 1 }));
        }
        return Promise.all(jobs).then(function () { return saved; });
      }).then(function (saved) {
        mode = 'pin';
        selectedPlaceId = saved.id;
        Geo.toast(editing ? 'Đã lưu pin.' : 'Đã tạo pin mới.');
        refreshAll();
        if (table) table.reload();
      }).catch(function (err) {
        Geo.setBusy(btn, false);
        Geo.toast(err.message, 'error');
      });
    }

    function archiveSelectedPin() {
      var place = placeOf(selectedPlaceId);
      if (!place) return;
      Geo.confirm({
        title: 'Lưu trữ địa danh?',
        message: 'Pin “' + place.name + '” sẽ bị gỡ khỏi bản đồ học sinh. Dữ liệu vẫn được giữ trong hệ thống.',
        confirmLabel: 'Lưu trữ',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        GeoAPI.archive('places', place.id).then(function () {
          var parent = regionOf(place.regionId);
          if (parent) return GeoAPI.update('regions', parent.id, { landmarkCount: Math.max(0, (parent.landmarkCount || 0) - 1) });
        }).then(function () {
          mode = '';
          selectedPlaceId = '';
          Geo.toast('Đã lưu trữ địa danh.');
          refreshAll();
          if (table) table.reload();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      });
    }

    /* ---------- Gán lớp ---------- */
    function toggleLayer(code, checked, checkbox) {
      var layer = layerOf(code);
      var region = regionOf(selectedRegionId);
      if (!layer || !region) return;
      var existing = dataRow(layer.id, region.id);
      checkbox.disabled = true;
      var req;
      if (checked) {
        if (existing && existing.status !== 'archived') { checkbox.disabled = false; return; }
        if (existing) req = GeoAPI.update('layerData', existing.id, { status: 'active' });
        else req = GeoAPI.create('layerData', {
          layerId: layer.id, regionId: region.id,
          value: (META[code] || {}).def || 0,
          note: 'Cập nhật từ trang dựng bản đồ'
        });
      } else {
        if (!existing || existing.status === 'archived') { checkbox.disabled = false; return; }
        req = GeoAPI.archive('layerData', existing.id);
      }
      req.then(function () {
        return GeoAPI.all('layerData', { includeArchived: true });
      }).then(function (res) {
        layerData = res.items;
        checkbox.disabled = false;
        Geo.toast(checked ? 'Đã gán lớp ' + layer.name + ' cho vùng.' : 'Đã bỏ lớp ' + layer.name + ' khỏi vùng.');
        renderMap();
        renderLegend();
        var meta = Geo.qs('[data-assign-layer="' + code + '"]', panelEl);
        if (meta) {
          var row = dataRow(layer.id, region.id);
          var info = meta.closest('.layer-row').querySelector('.layer-meta');
          info.textContent = row && row.status !== 'archived' ? Geo.num(row.value) + ' ' + (META[code] || {}).unit : 'Chưa gán dữ liệu';
        }
      }).catch(function (err) {
        checkbox.disabled = false;
        checkbox.checked = !checked;
        Geo.toast(err.message, 'error');
      });
    }

    /* ---------- Bảng địa danh ---------- */
    function buildTable() {
      if (table) return;
      table = Geo.Table({
        root: placeRoot,
        entity: 'places',
        search: '#build-search',
        count: '#place-count',
        pager: '#place-pager',
        searchIn: ['name', 'type', 'desc'],
        sort: 'name',
        caption: 'Danh sách địa danh trên bản đồ',
        filters: [{ el: '#build-region-filter', key: 'regionId' }],
        columns: [
          {
            key: 'name', label: 'Địa danh', render: function (p) {
              return '<div><div class="cell-main">' + Geo.esc(p.name) + '</div><div class="cell-sub">' + Geo.esc(p.desc) + '</div></div>';
            }
          },
          { key: 'regionId', label: 'Vùng', sortable: false, render: function (p) { var r = regionOf(p.regionId); return Geo.esc(r ? r.name : '—'); } },
          { key: 'type', label: 'Loại', render: function (p) { return '<span class="badge badge--muted">' + Geo.esc(p.type) + '</span>'; } },
          { key: 'x', label: 'Toạ độ', render: function (p) { return 'x ' + p.x + ' · y ' + p.y; } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, class: 'cell-actions', render: function (p) {
              return '<div class="table-actions">' +
                '<button class="icon-btn" type="button" data-action="edit" aria-label="Sửa ' + Geo.esc(p.name) + '">' + Geo.icon('pencil', 16) + '</button>' +
                '<button class="icon-btn" type="button" data-action="archive" aria-label="Lưu trữ ' + Geo.esc(p.name) + '">' + Geo.icon('archive', 16) + '</button>' +
                '</div>';
            }
          }
        ],
        empty: { icon: 'pin', title: 'Chưa có địa danh', text: 'Chạm lên bản đồ để đặt pin đầu tiên.' },
        onAction: function (action, row) {
          if (action === 'edit') {
            mode = 'pin';
            selectedPlaceId = row.id;
            selectedRegionId = '';
            renderMap();
            renderPanel();
          } else if (action === 'archive') {
            selectedPlaceId = row.id;
            archiveSelectedPin();
          }
        }
      });
    }

    function fillRegionSelects() {
      var filter = Geo.qs('#build-region-filter');
      var current = filter.value;
      filter.innerHTML = '<option value="">Tất cả vùng</option>' + regions.filter(function (r) { return r.status !== 'archived'; }).map(function (r) {
        return '<option value="' + r.id + '">' + Geo.esc(r.name) + '</option>';
      }).join('');
      filter.value = current;
      if (filter.value !== current) filter.value = '';
    }

    function fillLayerPreview() {
      var sel = Geo.qs('#preview-layer');
      sel.innerHTML = '<option value="">Không tô màu</option>' + layers.filter(function (l) { return l.status !== 'archived'; }).map(function (l) {
        return '<option value="' + l.code + '">' + Geo.esc(l.name) + '</option>';
      }).join('');
      sel.value = previewLayer;
      if (sel.value !== previewLayer) { previewLayer = ''; sel.value = ''; }
    }

    function refreshAll() {
      return Promise.all([
        GeoAPI.all('regions', { includeArchived: true, sort: 'name' }),
        GeoAPI.all('places', { includeArchived: true, sort: 'name' }),
        GeoAPI.all('mapLayers', { sort: 'id' }),
        GeoAPI.all('layerData', { includeArchived: true })
      ]).then(function (res) {
        regions = res[0].items;
        places = res[1].items;
        layers = res[2].items;
        layerData = res[3].items;
        fillRegionSelects();
        fillLayerPreview();
        renderMap();
        renderLegend();
        renderPanel();
      });
    }

    /* ---------- Sự kiện ---------- */
    mapEl.addEventListener('click', function (e) {
      var pin = e.target.closest('[data-place-id]');
      if (pin) {
        var id = pin.getAttribute('data-place-id');
        if (id === '__new') return;
        mode = 'pin';
        selectedPlaceId = id;
        selectedRegionId = '';
        renderMap();
        renderPanel();
        return;
      }
      var region = e.target.closest('[data-region-id]');
      if (region) {
        mode = 'region';
        selectedRegionId = region.getAttribute('data-region-id');
        selectedPlaceId = '';
        renderMap();
        renderPanel();
        return;
      }
      var svg = mapEl.querySelector('svg');
      if (!svg) return;
      var point = svg.createSVGPoint();
      point.x = e.clientX;
      point.y = e.clientY;
      var loc = point.matrixTransform(svg.getScreenCTM().inverse());
      draft = { x: Math.max(0, Math.min(640, Math.round(loc.x))), y: Math.max(0, Math.min(720, Math.round(loc.y))) };
      mode = 'new';
      selectedPlaceId = '';
      selectedRegionId = '';
      renderMap();
      renderPanel();
      var nameInput = Geo.qs('#bp-name', panelEl);
      if (nameInput) nameInput.focus();
    });

    mapEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var target = e.target.closest('[data-place-id], [data-region-id]');
      if (!target) return;
      e.preventDefault();
      target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    panelEl.addEventListener('change', function (e) {
      var checkbox = e.target.closest('[data-assign-layer]');
      if (checkbox) toggleLayer(checkbox.getAttribute('data-assign-layer'), checkbox.checked, checkbox);
    });

    panelEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-cancel-pin]')) { mode = ''; renderMap(); renderPanel(); return; }
      if (e.target.closest('[data-goto-region]')) {
        var place = placeOf(selectedPlaceId);
        if (place) {
          mode = 'region';
          selectedRegionId = place.regionId;
          selectedPlaceId = '';
          renderMap();
          renderPanel();
        }
        return;
      }
      if (e.target.closest('[data-archive-pin]')) { archiveSelectedPin(); }
    });

    panelEl.addEventListener('submit', function (e) {
      if (e.target.id !== 'pin-form') return;
      e.preventDefault();
      savePin(e.target, mode === 'pin' ? placeOf(selectedPlaceId) : null);
    });

    Geo.qs('#preview-layer').addEventListener('change', function (e) {
      previewLayer = e.target.value;
      renderMap();
      renderLegend();
    });

    function load() {
      mapEl.innerHTML = '<div class="skeleton"><div class="skeleton-line" style="height:280px"></div></div>';
      placeRoot.innerHTML = '<div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      refreshAll().then(function () {
        buildTable();
        renderPanel();
      }).catch(function (err) {
        mapEl.innerHTML = Geo.errorHTML(err.message);
        placeRoot.innerHTML = Geo.errorHTML(err.message);
        [mapEl, placeRoot].forEach(function (root) {
          var btn = root.querySelector('[data-retry]');
          if (btn) btn.addEventListener('click', load);
        });
      });
    }

    load();
  });
})();
