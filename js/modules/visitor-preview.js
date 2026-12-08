/* visitor-preview.js — bản đồ chỉ đọc với ba pin gợi ý và panel thông tin */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var canvas = Geo.qs('#preview-map');
    if (!canvas) return;
    var panel = Geo.qs('#preview-panel');
    var regions = [];
    var places = [];

    var iconBanner = Geo.qs('#preview-banner-icon');
    if (iconBanner) iconBanner.innerHTML = Geo.icon('info', 18);
    var iconRead = Geo.qs('#readonly-icon');
    if (iconRead) iconRead.innerHTML = Geo.icon('lock', 16);

    function regionOf(id) {
      return regions.filter(function (r) { return r.id === id; })[0];
    }

    function densityText(region) {
      if (!region || !region.area) return '—';
      if (region.id === 'r8') return '— (vùng biển, đảo)';
      return Geo.num(Math.round(region.pop / region.area)) + ' người/km²';
    }

    function keyCitiesHTML(region) {
      if (!region.keyCities || !region.keyCities.length) return '';
      return '<div><dt>Thành phố trọng điểm</dt><dd>' + region.keyCities.map(function (c) {
        return '<span class="strong">' + Geo.esc(c.name) + '</span> – ' + Geo.esc(c.role);
      }).join('<br>') + '</dd></div>';
    }

    function linksHTML(region) {
      if (!region.links || !region.links.length) return '';
      return '<div><dt>Liên hệ vùng</dt><dd>' + region.links.map(function (l) {
        return '• ' + Geo.esc(l);
      }).join('<br>') + '</dd></div>';
    }

    function showEmpty(message) {
      panel.innerHTML = '<div class="panel-empty">' + Geo.esc(message) + '</div>';
    }

    function showPlace(place) {
      var region = regionOf(place.regionId);
      panel.innerHTML = '<div class="card">' +
        '<div class="between"><h3>' + Geo.esc(place.name) + '</h3><span class="badge badge--primary">' + Geo.esc(place.type) + '</span></div>' +
        '<p class="small muted mt-2">' + Geo.esc(region ? region.name : '') + '</p>' +
        '<p class="mt-3">' + Geo.esc(place.desc) + '</p>' +
        '<dl class="detail-list mt-4">' +
        '<div><dt>Vùng</dt><dd>' + Geo.esc(region ? region.name : '—') + '</dd></div>' +
        '<div><dt>Diện tích vùng</dt><dd>' + (region ? Geo.num(region.area) + ' km²' : '—') + '</dd></div>' +
        '<div><dt>Dân số vùng</dt><dd>' + (region ? Geo.num(region.pop) + ' người' : '—') + '</dd></div>' +
        '</dl>' +
        '<a class="btn btn--primary btn--sm btn--block mt-4" href="register.html">Học đầy đủ</a>' +
        '</div>';
    }

    function showRegion(region) {
      var count = places.filter(function (p) { return p.regionId === region.id; }).length;
      panel.innerHTML = '<div class="card">' +
        '<div class="between"><h3>' + Geo.esc(region.name) + '</h3><span class="badge badge--muted">' + Geo.num(count) + ' pin</span></div>' +
        '<dl class="detail-list mt-3">' +
        '<div><dt>Diện tích</dt><dd>' + Geo.num(region.area) + ' km²</dd></div>' +
        '<div><dt>Dân số</dt><dd>' + Geo.num(region.pop) + ' người</dd></div>' +
        '<div><dt>Mật độ dân số</dt><dd>' + densityText(region) + '</dd></div>' +
        '<div><dt>Địa hình</dt><dd>' + Geo.esc(region.terrain) + '</dd></div>' +
        '<div><dt>Khí hậu</dt><dd>' + Geo.esc(region.climate) + '</dd></div>' +
        '<div><dt>Kinh tế</dt><dd>' + Geo.esc(region.economy) + '</dd></div>' +
        (region.grdp ? '<div><dt>GRDP bình quân</dt><dd>' + Geo.num(region.grdp) + ' triệu đồng/người (ước tính)</dd></div>' : '') +
        (region.provinces ? '<div><dt>Tỉnh/thành</dt><dd>' + Geo.esc(region.provinces) + '</dd></div>' : '') +
        keyCitiesHTML(region) +
        (region.strengths ? '<div><dt>Thế mạnh</dt><dd>' + Geo.esc(region.strengths) + '</dd></div>' : '') +
        (region.challenges ? '<div><dt>Thách thức</dt><dd>' + Geo.esc(region.challenges) + '</dd></div>' : '') +
        linksHTML(region) +
        '</dl>' +
        '<p class="small muted mt-3">Số liệu làm tròn phục vụ học tập, tham khảo Niên giám thống kê và SGK Địa lí 12.</p>' +
        '<a class="btn btn--secondary btn--sm btn--block mt-4" href="login.html">Đăng nhập để xem toàn bộ</a>' +
        '</div>';
    }

    function renderMap() {
      var pins = places.filter(function (p) { return ['p3', 'p4', 'p9'].indexOf(p.id) !== -1; });
      canvas.innerHTML = GeoMapSVG.render({ pins: pins, pinLabels: true, chrome: true });
      canvas.removeAttribute('aria-busy');
    }

    canvas.addEventListener('click', function (e) {
      var pin = e.target.closest('.map-pin');
      if (pin) {
        var place = places.filter(function (p) { return p.id === pin.getAttribute('data-place-id'); })[0];
        if (place) showPlace(place);
        return;
      }
      var regionEl = e.target.closest('[data-region-id]');
      if (regionEl) {
        var region = regionOf(regionEl.getAttribute('data-region-id'));
        if (region) showRegion(region);
      }
    });
    canvas.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var target = e.target.closest('.map-pin, [data-region-id]');
      if (!target) return;
      e.preventDefault();
      target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    function load() {
      canvas.setAttribute('aria-busy', 'true');
      canvas.innerHTML = Geo.skeletonHTML(4, 3);
      showEmpty('Đang tải bản đồ…');
      Promise.all([GeoAPI.all('regions'), GeoAPI.all('places')]).then(function (res) {
        regions = res[0].items;
        places = res[1].items;
        renderMap();
        var params = new URLSearchParams(location.search);
        var wanted = params.get('region');
        if (wanted && regionOf(wanted)) showRegion(regionOf(wanted));
        else showEmpty('Chọn một pin hoặc vùng trên bản đồ.');
      }).catch(function (err) {
        canvas.removeAttribute('aria-busy');
        canvas.innerHTML = Geo.errorHTML(err.message);
        var retry = canvas.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
        showEmpty('Không tải được thông tin địa danh.');
      });
    }

    load();
  });
})();
