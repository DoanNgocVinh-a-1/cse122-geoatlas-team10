/* index.js — trang chủ: số liệu, bản đồ hero và ba vùng nổi bật */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var heroMap = Geo.qs('#hero-map');
    if (!heroMap) return;
    var featured = Geo.qs('#featured-regions');
    var stats = Geo.qs('#hero-stats');

    function load() {
      heroMap.setAttribute('aria-busy', 'true');
      heroMap.innerHTML = '<div class="skeleton" aria-hidden="true"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      featured.setAttribute('aria-busy', 'true');
      featured.innerHTML = Geo.skeletonHTML(2, 3);

      Promise.all([
        GeoAPI.count('regions'),
        GeoAPI.count('places'),
        GeoAPI.count('mapLayers'),
        GeoAPI.all('regions'),
        GeoAPI.all('places')
      ]).then(function (res) {
        var regionCount = res[0], placeCount = res[1], layerCount = res[2];
        var regions = res[3].items, places = res[4].items;

        Geo.qs('#stat-regions').textContent = Geo.num(regionCount);
        Geo.qs('#stat-places').textContent = Geo.num(placeCount);
        Geo.qs('#stat-layers').textContent = Geo.num(layerCount);
        stats.removeAttribute('aria-busy');

        var heroPins = places.filter(function (p) { return ['p3', 'p4', 'p9'].indexOf(p.id) !== -1; });
        heroMap.innerHTML = GeoMapSVG.render({ pins: heroPins });
        heroMap.removeAttribute('aria-busy');

        var ids = ['r2', 'r5', 'r7'];
        var picked = ids.map(function (id) {
          return regions.filter(function (r) { return r.id === id; })[0];
        }).filter(Boolean);

        featured.innerHTML = picked.map(function (region) {
          return '<article class="card">' +
            '<div class="between"><h3>' + Geo.esc(region.name) + '</h3><span class="badge badge--muted">' + Geo.num(region.landmarkCount) + ' địa danh</span></div>' +
            '<p class="muted small mt-3">' + Geo.esc(region.economy) + '</p>' +
            '<div class="feature-meta"><span>Diện tích ' + Geo.num(region.area) + ' km²</span><span>Dân số ' + Geo.num(region.pop) + '</span></div>' +
            '<div class="mt-4"><a class="btn btn--secondary btn--sm" href="visitor-preview.html?region=' + region.id + '">Xem vùng</a></div>' +
            '</article>';
        }).join('');
        featured.removeAttribute('aria-busy');
      }).catch(function (err) {
        stats.removeAttribute('aria-busy');
        heroMap.removeAttribute('aria-busy');
        heroMap.innerHTML = Geo.errorHTML(err.message);
        var retry = heroMap.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
        featured.removeAttribute('aria-busy');
        featured.innerHTML = '<div class="card"><p class="muted">Không tải được dữ liệu vùng. Vui lòng thử lại.</p></div>';
      });
    }

    load();
  });
})();
