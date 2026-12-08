/* student-layers.js — bốn lớp chuyên đề, chú giải, tô màu vùng và câu nhận xét theo tổ hợp */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var mapEl = Geo.qs('#layer-map');
    if (!mapEl) return;
    var switchesEl = Geo.qs('#layer-switches');
    var legendEl = Geo.qs('#layer-legend');
    var summaryEl = Geo.qs('#layer-summary');
    var detailEl = Geo.qs('#layer-detail');

    var student = GeoAPI.currentUser() || { id: 'u4' };
    var layers = [], data = [], regions = [];
    var enabled = [];
    var activeRegion = '';

    var META = {
      climate: { desc: 'Nhiệt độ trung bình năm', unit: '°C' },
      terrain: { desc: 'Tỉ lệ diện tích đồi núi', unit: '%' },
      population: { desc: 'Mật độ dân số', unit: 'người/km²' },
      economy: { desc: 'GRDP bình quân đầu người', unit: 'triệu đồng' }
    };

    function metaOf(layer) {
      var fallback = META[layer.code] || { desc: '', unit: '' };
      return {
        desc: layer.desc || fallback.desc,
        unit: layer.unit || fallback.unit,
        source: layer.source || ''
      };
    }
    var SUMMARY = {
      climate: 'Khí hậu tạo nên các đai thực vật và mùa vụ khác nhau giữa các vùng.',
      terrain: 'Địa hình quyết định hướng giao thông, thủy điện và kiểu canh tác.',
      population: 'Dân cư tập trung ở đồng bằng, ven biển và thưa dần lên miền núi.',
      economy: 'Kinh tế phản ánh lợi thế tự nhiên và mức độ đô thị hóa của từng vùng.',
      'climate+terrain': 'Vùng núi cao lạnh có sinh thái ôn đới, đồng bằng thấp nóng ẩm phù hợp lúa nước.',
      'terrain+economy': 'Đồi núi thuận thủy điện, đồng bằng thuận công nghiệp và dịch vụ.',
      'climate+economy': 'Nắng mưa phân mùa điều tiết cây trồng, năng suất và du lịch theo mùa.',
      'population+economy': 'Dân cư đông tạo nguồn lao động, thúc đẩy công nghiệp và dịch vụ.',
      'climate+terrain+economy': 'Địa hình và khí hậu kết hợp hình thành vùng chuyên canh gắn với kinh tế địa phương.',
      'climate+terrain+population': 'Vùng núi thưa dân nhưng khí hậu mát lạnh thuận du lịch và cây ôn đới.',
      'climate+population+economy': 'Khí hậu và dân cư định hình các đô thị ven biển cùng du lịch theo mùa.',
      'terrain+population+economy': 'Đồng bằng đông dân phát triển công nghiệp, miền núi khó khăn giao thông.',
      'climate+terrain+population+economy': 'Địa hình chia cắt khí hậu, khí hậu quy định canh tác, dân cư và kinh tế bám theo vùng thuận lợi.'
    };

    function storageKey() { return 'geoatlas.layers.' + student.id; }

    function loadEnabled() {
      try {
        var raw = localStorage.getItem(storageKey());
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) return parsed;
          if (Array.isArray(parsed)) return [];
        }
      } catch (err) { /* bỏ qua */ }
      return ['climate', 'terrain'];
    }

    function saveEnabled() {
      try { localStorage.setItem(storageKey(), JSON.stringify(enabled)); } catch (err) { /* bỏ qua */ }
    }

    function layerOf(code) { return layers.filter(function (l) { return l.code === code; })[0]; }

    function enabledLayers() {
      return enabled.map(layerOf).filter(function (l) { return !!l; });
    }

    function valuesOf(layer) {
      return data.filter(function (d) { return d.layerId === layer.id; });
    }

    function rangeOf(layer) {
      var nums = valuesOf(layer).map(function (d) { return d.value; });
      if (!nums.length) return { min: 0, max: 0 };
      return { min: Math.min.apply(null, nums), max: Math.max.apply(null, nums) };
    }

    function renderSwitches() {
      var active = enabledLayers();
      var baseCode = active.length ? active[0].code : '';
      switchesEl.innerHTML = layers.map(function (layer) {
        var on = enabled.indexOf(layer.code) !== -1;
        var meta = metaOf(layer);
        var style = on && layer.code !== baseCode
          ? hatchStyle(layer.color, 1, angleOf(layer), 1)
          : 'background:' + layer.color;
        return '<div class="layer-row">' +
          '<span class="layer-swatch" style="' + style + '"></span>' +
          '<div class="layer-info"><div class="layer-name">' + Geo.esc(layer.name) + '</div>' +
          '<div class="layer-meta">' + Geo.esc(meta.desc) + '</div></div>' +
          '<label class="switch"><input type="checkbox" data-layer="' + layer.code + '"' + (on ? ' checked' : '') +
          ' aria-label="Bật lớp ' + Geo.esc(layer.name) + '"><span class="switch-track"></span></label>' +
          '</div>';
      }).join('');
    }

    function paintSwitches() {
      var active = enabledLayers();
      var baseCode = active.length ? active[0].code : '';
      var nodes = switchesEl.querySelectorAll('.layer-swatch');
      layers.forEach(function (layer, i) {
        var node = nodes[i];
        if (!node) return;
        var on = enabled.indexOf(layer.code) !== -1;
        node.setAttribute('style', on && layer.code !== baseCode
          ? hatchStyle(layer.color, 1, angleOf(layer), 1)
          : 'background:' + layer.color);
      });
    }

    function rgba(hex, alpha) {
      var h = String(hex || '').replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      if (isNaN(n)) return hex;
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
    }

    var HATCH_ANGLE = { climate: 45, terrain: 135, population: 0, economy: 90 };
    var STEP_BREAKS = {
      climate: [26, 24, 20],
      terrain: [65, 46, 20],
      population: [800, 431, 200],
      economy: [180, 121, 90]
    };
    var SOLID_ALPHAS = [0.75, 0.55, 0.4, 0.2];
    var HATCH_ALPHAS = [0.85, 0.85, 0.85, 0.85];
    var HATCH_KINDS = ['cross', 'line', 'dots', 'sparse'];

    function angleOf(layer) {
      return HATCH_ANGLE[layer.code] != null ? HATCH_ANGLE[layer.code] : 45;
    }

    function stepIndex(code, value, min, max) {
      var breaks = STEP_BREAKS[code];
      if (breaks) {
        if (value >= breaks[0]) return 0;
        if (value >= breaks[1]) return 1;
        if (value >= breaks[2]) return 2;
        return 3;
      }
      var ratio = max === min ? 0.5 : (value - min) / (max - min);
      if (ratio >= 0.75) return 0;
      if (ratio >= 0.5) return 1;
      if (ratio >= 0.25) return 2;
      return 3;
    }

    function hatchStyle(color, alpha, angle, step) {
      var kind = HATCH_KINDS[step] || 'line';
      var a = (angle + 90) % 180;
      var c = rgba(color, alpha);
      if (kind === 'cross') {
        return 'background-image:repeating-linear-gradient(' + a + 'deg, transparent 0 2.4px, ' + c + ' 2.4px 4.2px),' +
          'repeating-linear-gradient(' + ((a + 90) % 180) + 'deg, transparent 0 2.4px, ' + c + ' 2.4px 4.2px);';
      }
      if (kind === 'dots') {
        return 'background-image:radial-gradient(' + c + ' 1.4px, transparent 1.5px);background-size:6px 6px;';
      }
      if (kind === 'sparse') {
        return 'background-image:radial-gradient(' + c + ' 1.4px, transparent 1.5px);background-size:9.5px 9.5px;';
      }
      return 'background-image:repeating-linear-gradient(' + a + 'deg, transparent 0 3.6px, ' + c + ' 3.6px 6px);';
    }

    function renderLegend() {
      if (!enabled.length) {
        legendEl.innerHTML = '<p class="small muted">Chưa có lớp nào được bật.</p>';
        return;
      }
      legendEl.innerHTML = enabledLayers().map(function (layer, index) {
        var range = rangeOf(layer);
        var meta = metaOf(layer);
        var angle = angleOf(layer);
        var solid = index === 0;
        var alphas = solid ? SOLID_ALPHAS : HATCH_ALPHAS;
        function swatchStyle(alpha, step) {
          return solid ? 'background:' + rgba(layer.color, alpha) : hatchStyle(layer.color, alpha, angle, step);
        }
        var steps;
        if (layer.legend && layer.legend.length) {
          steps = '<span class="legend-steps">' + layer.legend.map(function (step, i) {
            return '<span class="legend-step">' +
              '<i style="' + swatchStyle(alphas[i] || 0.5, i) + '" aria-hidden="true"></i>' +
              '<span class="legend-step-text"><strong>' + Geo.esc(step.label) + '</strong> · ' + Geo.esc(step.note) + '</span>' +
              '</span>';
          }).join('') + '</span>';
        } else {
          steps = '<span class="legend-steps">' + alphas.map(function (alpha, i) {
            var text = i === 0 ? 'Cao · ' + Geo.num(range.max) : (i === alphas.length - 1 ? 'Thấp · ' + Geo.num(range.min) : '');
            return '<span class="legend-step">' +
              '<i style="' + swatchStyle(alpha, i) + '" aria-hidden="true"></i>' +
              '<span class="legend-step-text">' + text + '</span>' +
              '</span>';
          }).join('') + '</span>';
        }
        return '<div class="legend-item legend-item--layer">' +
          '<span class="legend-head"><span class="legend-swatch" style="' + swatchStyle(1, 1) + '"></span>' +
          '<span class="legend-name">' + Geo.esc(layer.name) + '</span></span>' +
          '<span class="legend-desc">' + (meta.desc ? Geo.esc(meta.desc) : '') + (meta.unit ? ' (' + Geo.esc(meta.unit) + ')' : '') + '</span>' +
          steps +
          (meta.source ? '<span class="legend-source">Nguồn: ' + Geo.esc(meta.source) + '</span>' : '') +
          '</div>';
      }).join('');
    }

    function renderSummary() {
      if (!enabled.length) {
        summaryEl.textContent = 'Chưa bật lớp nào. Bật một lớp để xem nhận xét về mối quan hệ địa lý.';
        return;
      }
      var key = layers.filter(function (l) { return enabled.indexOf(l.code) !== -1; })
        .map(function (l) { return l.code; }).join('+');
      summaryEl.textContent = SUMMARY[key] || 'Các lớp đang bật cho thấy sự liên hệ giữa tự nhiên, dân cư và kinh tế của vùng.';
    }

    function renderMap() {
      if (!enabled.length) {
        mapEl.innerHTML = Geo.emptyHTML({
          icon: 'layers', title: 'Chưa bật lớp nào',
          text: 'Bật ít nhất một lớp để tô màu các vùng.', actionLabel: 'Bật lớp Khí hậu', actionAttr: 'data-enable-climate'
        });
        return;
      }
      var overlays = enabledLayers().map(function (layer, index) {
        var values = valuesOf(layer);
        var nums = values.map(function (v) { return v.value; });
        var min = nums.length ? Math.min.apply(null, nums) : 0;
        var max = nums.length ? Math.max.apply(null, nums) : 0;
        var solid = index === 0;
        var alphas = solid ? SOLID_ALPHAS : HATCH_ALPHAS;
        var opacity = {};
        var steps = {};
        values.forEach(function (item) {
          var step = stepIndex(layer.code, item.value, min, max);
          opacity[item.regionId] = alphas[step];
          steps[item.regionId] = step;
        });
        var overlay = { color: layer.color, opacity: opacity, steps: steps, pattern: !solid, angle: angleOf(layer) };
        if (!solid) overlay.kinds = HATCH_KINDS;
        return overlay;
      });
      mapEl.innerHTML = GeoMapSVG.render({ overlays: overlays, activeId: activeRegion, pins: false, neutralBase: true });
      mapEl.removeAttribute('aria-busy');
    }

    function renderDetail() {
      if (!activeRegion || !enabled.length) { detailEl.hidden = true; return; }
      var region = regions.filter(function (r) { return r.id === activeRegion; })[0];
      if (!region) { detailEl.hidden = true; return; }
      var rows = layers.filter(function (l) { return enabled.indexOf(l.code) !== -1; }).map(function (layer) {
        var entry = data.filter(function (d) { return d.layerId === layer.id && d.regionId === activeRegion; })[0];
        var meta = metaOf(layer);
        return '<div class="detail-layer"><dt>' + Geo.esc(layer.name) + '</dt>' +
          '<dd>' + (entry ? Geo.num(entry.value) + ' ' + Geo.esc(meta.unit) + ' · ' + Geo.esc(entry.note) : 'Chưa có dữ liệu') +
          (meta.source ? '<span class="detail-source">Nguồn: ' + Geo.esc(meta.source) + '</span>' : '') +
          '</dd></div>';
      }).join('');
      detailEl.innerHTML = '<div class="between mb-3"><h3>' + Geo.esc(region.name) + '</h3>' +
        '<button class="icon-btn" type="button" data-clear-detail aria-label="Đóng chi tiết">' + Geo.icon('x', 18) + '</button></div>' +
        '<dl class="detail-list">' + rows + '</dl>';
      detailEl.hidden = false;
    }

    function updateAll() {
      paintSwitches();
      renderMap();
      renderLegend();
      renderSummary();
      renderDetail();
    }

    switchesEl.addEventListener('change', function (e) {
      var input = e.target.closest('[data-layer]');
      if (!input) return;
      var code = input.getAttribute('data-layer');
      if (input.checked) {
        if (enabled.indexOf(code) === -1) enabled.push(code);
      } else {
        enabled = enabled.filter(function (item) { return item !== code; });
      }
      saveEnabled();
      updateAll();
    });

    mapEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-enable-climate]')) {
        enabled.push('climate');
        saveEnabled();
        renderSwitches();
        updateAll();
        return;
      }
      var regionEl = e.target.closest('[data-region-id]');
      if (regionEl) {
        activeRegion = regionEl.getAttribute('data-region-id');
        renderMap();
        renderDetail();
      }
    });

    mapEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var regionEl = e.target.closest('[data-region-id]');
      if (!regionEl) return;
      e.preventDefault();
      regionEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    detailEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-detail]')) {
        activeRegion = '';
        renderMap();
        renderDetail();
      }
    });

    function load() {
      mapEl.setAttribute('aria-busy', 'true');
      mapEl.innerHTML = Geo.skeletonHTML(4, 3);
      switchesEl.innerHTML = Geo.skeletonHTML(4, 2);
      legendEl.innerHTML = '<div class="skeleton-line"></div><div class="skeleton-line mt-2"></div>';
      summaryEl.textContent = 'Đang tải…';
      Promise.all([
        GeoAPI.all('regions', { sort: 'name', dir: 'asc' }),
        GeoAPI.all('mapLayers'),
        GeoAPI.all('layerData')
      ]).then(function (res) {
        regions = res[0].items;
        layers = res[1].items;
        data = res[2].items;
        enabled = loadEnabled().filter(function (code) { return !!layerOf(code); });
        var params = new URLSearchParams(location.search);
        var wanted = params.get('region');
        if (wanted && regions.some(function (r) { return r.id === wanted; })) activeRegion = wanted;
        renderSwitches();
        updateAll();
      }).catch(function (err) {
        mapEl.removeAttribute('aria-busy');
        mapEl.innerHTML = Geo.errorHTML(err.message);
        var retry = mapEl.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
        switchesEl.innerHTML = '<p class="small muted">Không tải được lớp chuyên đề.</p>';
        legendEl.innerHTML = '<p class="small muted">—</p>';
        summaryEl.textContent = 'Không tải được dữ liệu.';
      });
    }

    load();
  });
})();
