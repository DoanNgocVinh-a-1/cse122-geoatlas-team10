/* admin-config.js — cấu hình vùng, loại lớp chuyên đề và thiết lập chung */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var tabs = Geo.qsa('[role="tab"]');
    if (!tabs.length) return;
    var regionTable = null;
    var layerTable = null;

    function activeTab() {
      var tab = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
      return tab ? tab.id.replace('tab-', '') : 'regions';
    }

    function selectTab(tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        Geo.qs('#' + t.getAttribute('aria-controls')).hidden = !selected;
      });
    }

    /* ---------- Vùng ---------- */
    function toggleRegion(row) {
      if (row.status === 'archived') {
        GeoAPI.update('regions', row.id, { status: 'active' }).then(function () {
          Geo.toast('Đã kích hoạt lại vùng.');
          regionTable.reload();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
        return;
      }
      Geo.confirm({
        title: 'Tạm ẩn vùng?',
        message: '“' + row.name + '” sẽ không còn trong danh sách chọn vùng của học sinh và giáo viên. Dữ liệu lớp chuyên đề, địa danh vẫn được giữ nguyên.',
        confirmLabel: 'Tạm ẩn',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        GeoAPI.update('regions', row.id, { status: 'archived' }).then(function () {
          Geo.toast('Đã tạm ẩn vùng.');
          regionTable.reload();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      });
    }

    function buildRegionTable() {
      regionTable = Geo.Table({
        root: '#region-table',
        entity: 'regions',
        search: '#region-search',
        count: '#region-count',
        pager: '#region-pager',
        searchIn: ['name', 'terrain'],
        includeArchived: true,
        sort: 'name',
        caption: 'Danh sách vùng địa lý và trạng thái hiển thị',
        filters: [{ el: '#region-status', key: 'status' }],
        columns: [
          {
            key: 'name', label: 'Vùng', render: function (r) {
              return '<div class="cell-main">' + Geo.esc(r.name) + '</div><div class="cell-sub">' + Geo.esc(r.terrain) + '</div>';
            }
          },
          { key: 'area', label: 'Diện tích (km²)', render: function (r) { return Geo.num(r.area); } },
          { key: 'pop', label: 'Dân số', render: function (r) { return Geo.num(r.pop); } },
          { key: 'landmarkCount', label: 'Địa danh', render: function (r) { return Geo.num(r.landmarkCount); } },
          { key: 'status', label: 'Trạng thái', render: function (r) { return Geo.statusBadge(r.status); } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, render: function (r) {
              var label = r.status === 'archived' ? 'Kích hoạt' : 'Tạm ẩn';
              var icon = r.status === 'archived' ? 'check' : 'eye';
              return '<div class="table-actions"><button class="icon-btn" type="button" data-action="toggle" aria-label="' + label + ' ' + Geo.esc(r.name) + '" title="' + label + '">' + Geo.icon(icon, 16) + '</button></div>';
            }
          }
        ],
        empty: { icon: 'map', title: 'Chưa có vùng dữ liệu', text: 'Vùng địa lý sẽ xuất hiện tại đây khi được tạo.' },
        onAction: function (action, row) {
          if (action === 'toggle' && row) toggleRegion(row);
        }
      });
    }

    /* ---------- Loại lớp ---------- */
    function openLayerForm(row) {
      var editing = !!row;
      var body = '<form id="layer-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="field field--full"><label for="lf-name">Tên lớp</label><input class="input" id="lf-name" required value="' + (editing ? Geo.esc(row.name) : '') + '"></div>' +
        '<div class="field"><label for="lf-code">Mã lớp</label><input class="input" id="lf-code" placeholder="vd: landuse" autocomplete="off"' + (editing ? ' disabled' : '') + ' value="' + (editing ? Geo.esc(row.code) : '') + '">' +
        (editing ? '<p class="hint">Mã lớp không đổi sau khi tạo.</p>' : '<p class="hint">Chỉ dùng chữ thường, số, gạch ngang; 3–20 ký tự.</p>') + '</div>' +
        '<div class="field"><label for="lf-color">Màu hiển thị</label><input class="input" id="lf-color" type="color" value="' + (editing ? Geo.esc(row.color) : '#0FA37F') + '"></div>' +
        '<div class="field field--full"><p class="hint">Mỗi mã lớp chỉ dùng cho một lớp để bảo đảm dữ liệu tô màu chính xác.</p></div>' +
        '</div></form>';
      Geo.openModal({
        title: editing ? 'Sửa lớp chuyên đề' : 'Thêm lớp chuyên đề',
        body: body,
        footer: '<button class="btn" type="button" data-modal-close>Huỷ</button>' +
          '<button class="btn btn--primary" type="submit" form="layer-form">' + (editing ? 'Lưu thay đổi' : 'Thêm lớp') + '</button>',
        onMount: function (modal, close) {
          var form = Geo.qs('#layer-form', modal);
          var nameEl = Geo.qs('#lf-name', form);
          var codeEl = Geo.qs('#lf-code', form);
          var colorEl = Geo.qs('#lf-color', form);
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            [nameEl, codeEl, colorEl].forEach(Geo.clearFieldError);
            var ok = true;
            var code = codeEl.value.trim().toLowerCase();
            if (nameEl.value.trim().length < 2) { Geo.fieldError(nameEl, 'Tên lớp cần ít nhất 2 ký tự.'); ok = false; }
            if (!editing && !/^[a-z][a-z0-9_-]{2,19}$/.test(code)) { Geo.fieldError(codeEl, 'Mã lớp cần 3–20 ký tự, bắt đầu bằng chữ thường.'); ok = false; }
            if (!/^#[0-9a-fA-F]{6}$/.test(colorEl.value)) { Geo.fieldError(colorEl, 'Màu cần ở dạng #RRGGBB.'); ok = false; }
            if (!ok) return;
            var btn = modal.querySelector('[form="layer-form"]');
            Geo.setBusy(btn, true, 'Đang lưu...');
            GeoAPI.all('mapLayers', { includeArchived: true }).then(function (res) {
              var duplicate = res.items.some(function (l) {
                return l.id !== (editing ? row.id : '') && l.code === code;
              });
              if (duplicate) {
                Geo.setBusy(btn, false);
                Geo.fieldError(codeEl, 'Mã lớp này đã tồn tại.');
                return null;
              }
              var payload = { name: nameEl.value.trim(), color: colorEl.value, code: code };
              return editing ? GeoAPI.update('mapLayers', row.id, payload)
                : GeoAPI.create('mapLayers', Object.assign({ status: 'active' }, payload));
            }).then(function (saved) {
              if (!saved) return;
              close();
              Geo.toast(editing ? 'Đã cập nhật lớp chuyên đề.' : 'Đã thêm lớp chuyên đề mới.');
              layerTable.reload();
            }).catch(function (err) {
              Geo.setBusy(btn, false);
              Geo.toast(err.message, 'error');
            });
          });
        }
      });
    }

    function toggleLayer(row) {
      if (row.status === 'archived') {
        GeoAPI.update('mapLayers', row.id, { status: 'active' }).then(function () {
          Geo.toast('Đã kích hoạt lại lớp.');
          layerTable.reload();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
        return;
      }
      Geo.confirm({
        title: 'Tạm ẩn lớp chuyên đề?',
        message: 'Lớp “' + row.name + '” sẽ không còn hiển thị trong trang Lớp chuyên đề của học sinh. Dữ liệu giá trị theo vùng vẫn được giữ nguyên.',
        confirmLabel: 'Tạm ẩn',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        GeoAPI.update('mapLayers', row.id, { status: 'archived' }).then(function () {
          Geo.toast('Đã tạm ẩn lớp chuyên đề.');
          layerTable.reload();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      });
    }

    function buildLayerTable() {
      layerTable = Geo.Table({
        root: '#layer-table',
        entity: 'mapLayers',
        search: '#layer-search',
        count: '#layer-count',
        pager: '#layer-pager',
        searchIn: ['name', 'code'],
        includeArchived: true,
        sort: 'name',
        caption: 'Danh sách loại lớp chuyên đề',
        filters: [{ el: '#layer-status', key: 'status' }],
        columns: [
          {
            key: 'name', label: 'Lớp', render: function (l) {
              return '<div class="flex"><span class="layer-swatch" style="background:' + Geo.esc(l.color) + '"></span>' +
                '<span class="cell-main">' + Geo.esc(l.name) + '</span></div>';
            }
          },
          { key: 'code', label: 'Mã lớp', render: function (l) { return '<code>' + Geo.esc(l.code) + '</code>'; } },
          {
            key: 'color', label: 'Màu', render: function (l) {
              return '<span class="flex"><span class="layer-swatch" style="background:' + Geo.esc(l.color) + '"></span><span class="small muted">' + Geo.esc(l.color) + '</span></span>';
            }
          },
          { key: 'status', label: 'Trạng thái', render: function (l) { return Geo.statusBadge(l.status); } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, render: function (l) {
              var toggleLabel = l.status === 'archived' ? 'Kích hoạt' : 'Tạm ẩn';
              var toggleIcon = l.status === 'archived' ? 'check' : 'eye';
              return '<div class="table-actions">' +
                '<button class="icon-btn" type="button" data-action="edit" aria-label="Sửa ' + Geo.esc(l.name) + '" title="Sửa">' + Geo.icon('pencil', 16) + '</button>' +
                '<button class="icon-btn" type="button" data-action="toggle" aria-label="' + toggleLabel + ' ' + Geo.esc(l.name) + '" title="' + toggleLabel + '">' + Geo.icon(toggleIcon, 16) + '</button>' +
                '</div>';
            }
          }
        ],
        empty: { icon: 'layers', title: 'Chưa có lớp chuyên đề', text: 'Thêm lớp đầu tiên để học sinh có thể bật tắt trên bản đồ.' },
        onAction: function (action, row) {
          if (!row) return;
          if (action === 'edit') openLayerForm(row);
          else if (action === 'toggle') toggleLayer(row);
        }
      });
    }

    /* ---------- Thiết lập chung ---------- */
    function renderSystem(config) {
      var body = Geo.qs('#system-body');
      Geo.qs('#config-updated').textContent = 'Cập nhật lần cuối ' + Geo.dateTime(config.updatedAt);
      body.innerHTML = '<form id="system-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="field"><label for="sc-name">Tên trường</label><input class="input" id="sc-name" required value="' + Geo.esc(config.schoolName) + '"></div>' +
        '<div class="field"><label for="sc-year">Năm học</label><input class="input" id="sc-year" placeholder="2025–2026" required value="' + Geo.esc(config.schoolYear) + '"></div>' +
        '<div class="field"><label for="sc-domain">Tên miền email</label><input class="input" id="sc-domain" placeholder="geoatlas.vn" required value="' + Geo.esc(config.emailDomain) + '"></div>' +
        '<div class="field"><label for="sc-pass">Điểm đạt quiz</label><input class="input" id="sc-pass" type="number" min="0" max="10" step="0.5" value="' + Geo.esc(config.passScore) + '"></div>' +
        '<div class="field"><label for="sc-attempts">Số lần làm quiz tối đa</label><input class="input" id="sc-attempts" type="number" min="1" max="10" step="1" value="' + Geo.esc(config.maxAttempts) + '"></div>' +
        '<div class="field"><label for="sc-register">Cho phép tự đăng ký</label>' +
        '<label class="switch"><input type="checkbox" id="sc-register"' + (config.allowRegister ? ' checked' : '') + '><span class="switch-track"></span><span class="small muted">Bật để học sinh tự tạo tài khoản</span></label></div>' +
        '<div class="field"><label for="sc-maintenance">Chế độ bảo trì</label>' +
        '<label class="switch"><input type="checkbox" id="sc-maintenance"' + (config.maintenance ? ' checked' : '') + '><span class="switch-track"></span><span class="small muted">Tạm khóa đăng nhập để bảo trì</span></label></div>' +
        '</div>' +
        '<div class="between mt-3"><p class="small muted">Thay đổi được lưu vào bộ dữ liệu localStorage của trình duyệt.</p>' +
        '<button class="btn btn--primary" type="submit" form="system-form">Lưu cấu hình</button></div>' +
        '</form>';

      var form = Geo.qs('#system-form', body);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameEl = Geo.qs('#sc-name', form), yearEl = Geo.qs('#sc-year', form), domainEl = Geo.qs('#sc-domain', form);
        var passEl = Geo.qs('#sc-pass', form), attemptsEl = Geo.qs('#sc-attempts', form);
        [nameEl, yearEl, domainEl, passEl, attemptsEl].forEach(Geo.clearFieldError);
        var ok = true;
        if (!nameEl.value.trim()) { Geo.fieldError(nameEl, 'Vui lòng nhập tên trường.'); ok = false; }
        if (!yearEl.value.trim()) { Geo.fieldError(yearEl, 'Vui lòng nhập năm học.'); ok = false; }
        if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domainEl.value.trim())) { Geo.fieldError(domainEl, 'Tên miền chưa đúng, ví dụ geoatlas.vn.'); ok = false; }
        if (passEl.value === '' || Number(passEl.value) < 0 || Number(passEl.value) > 10) { Geo.fieldError(passEl, 'Điểm đạt trong khoảng 0–10.'); ok = false; }
        if (!attemptsEl.value || Number(attemptsEl.value) < 1 || Number(attemptsEl.value) > 10) { Geo.fieldError(attemptsEl, 'Số lần làm trong khoảng 1–10.'); ok = false; }
        if (!ok) return;
        var btn = form.querySelector('[form="system-form"]');
        Geo.setBusy(btn, true, 'Đang lưu...');
        GeoAPI.saveConfig({
          schoolName: nameEl.value.trim(),
          schoolYear: yearEl.value.trim(),
          emailDomain: domainEl.value.trim(),
          passScore: Number(passEl.value),
          maxAttempts: Number(attemptsEl.value),
          allowRegister: Geo.qs('#sc-register', form).checked,
          maintenance: Geo.qs('#sc-maintenance', form).checked
        }).then(function (saved) {
          renderSystem(saved);
          Geo.toast('Đã lưu cấu hình hệ thống.');
        }).catch(function (err) {
          Geo.setBusy(btn, false);
          Geo.toast(err.message, 'error');
        });
      });
    }

    function loadSystem() {
      var body = Geo.qs('#system-body');
      body.innerHTML = '<div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      GeoAPI.getConfig().then(renderSystem).catch(function (err) {
        body.innerHTML = Geo.errorHTML(err.message);
        var retry = body.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', loadSystem);
      });
    }

    /* ---------- Tabs, demo và khởi động ---------- */
    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { selectTab(tab); });
      tab.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var next = tabs[(index + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        selectTab(next);
        next.focus();
      });
    });

    Geo.qsa('[data-demo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-demo');
        var tab = activeTab();
        if (mode === 'empty') {
          if (tab === 'regions') regionTable.showEmpty({ icon: 'map', title: 'Chưa có vùng dữ liệu', text: 'Chưa có vùng nào trong hệ thống. Đây là trạng thái minh hoạ.' });
          else if (tab === 'layers') layerTable.showEmpty({ icon: 'layers', title: 'Chưa có lớp chuyên đề', text: 'Chưa có lớp nào trong hệ thống. Đây là trạng thái minh hoạ.' });
          else {
            Geo.qs('#system-body').innerHTML = Geo.emptyHTML({ icon: 'settings', title: 'Chưa có cấu hình', text: 'Cấu hình hệ thống chưa được khởi tạo. Đây là trạng thái minh hoạ.' });
            Geo.qs('#config-updated').textContent = '';
          }
        } else if (mode === 'error') {
          if (tab === 'regions') regionTable.showError('Không thể tải danh sách vùng. Vui lòng thử lại.');
          else if (tab === 'layers') layerTable.showError('Không thể tải danh sách lớp chuyên đề. Vui lòng thử lại.');
          else {
            var body = Geo.qs('#system-body');
            body.innerHTML = Geo.errorHTML('Không thể tải cấu hình hệ thống. Vui lòng thử lại.');
            var retry = body.querySelector('[data-retry]');
            if (retry) retry.addEventListener('click', loadSystem);
          }
        } else {
          regionTable.reload();
          layerTable.reload();
          loadSystem();
          Geo.toast('Đã tải lại dữ liệu mẫu.', 'success');
        }
      });
    });

    buildRegionTable();
    buildLayerTable();
    loadSystem();

    Geo.qs('#add-layer').addEventListener('click', function () { openLayerForm(null); });
  });
})();
