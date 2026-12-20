/* student-map.js — bản đồ 7 vùng: pin, tìm/lọc, zoom, panel chi tiết và bài học liên quan */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var stage = Geo.qs('#map-stage');
    if (!stage) return;
    var canvas = Geo.qs('#map-canvas');
    var panel = Geo.qs('#map-panel');
    var relatedSection = Geo.qs('#related-section');
    var relatedBody = Geo.qs('#related-body');
    var searchEl = Geo.qs('#map-search');
    var filterEl = Geo.qs('#map-region-filter');
    var countEl = Geo.qs('#map-count');
    var tooltip = Geo.qs('#map-tooltip');
    var iconHolder = Geo.qs('#map-search-icon');
    if (iconHolder) iconHolder.innerHTML = Geo.icon('search', 18);

    var student = GeoAPI.currentUser() || { id: 'u4' };
    var state = { zoom: 100, panX: 0, panY: 0, search: '', regionFilter: '', activeRegion: null, activePlace: null };
    var regions = [], places = [], lessons = [];
    var params = new URLSearchParams(location.search);
    if (params.get('q')) { state.search = params.get('q'); searchEl.value = state.search; }

    function exploredKey() { return 'geoatlas.explored.' + student.id; }

    function markExplored(regionId) {
      if (!regionId) return;
      try {
        var raw = localStorage.getItem(exploredKey());
        var arr = raw ? JSON.parse(raw) : ['r1', 'r2', 'r5'];
        if (!Array.isArray(arr)) arr = [];
        if (arr.indexOf(regionId) === -1) {
          arr.push(regionId);
          localStorage.setItem(exploredKey(), JSON.stringify(arr));
          var region = findRegion(regionId);
          if (region) Geo.toast('Đã đánh dấu ' + region.name + ' là đã khám phá.', 'info');
        }
      } catch (err) { /* bỏ qua */ }
    }

    function findRegion(id) { return regions.filter(function (r) { return r.id === id; })[0]; }
    function findPlace(id) { return places.filter(function (p) { return p.id === id; })[0]; }

    function densityText(region) {
      if (!region || !region.area) return '—';
      if (region.id === 'r8') return '— (vùng biển, đảo)';
      return Geo.num(Math.round(region.pop / region.area)) + ' người/km²';
    }

    function filteredPlaces() {
      var needle = GeoAPI.normalize(state.search);
      return places.filter(function (place) {
        if (state.regionFilter && place.regionId !== state.regionFilter) return false;
        if (!needle) return true;
        var region = findRegion(place.regionId);
        return GeoAPI.normalize(place.name).indexOf(needle) !== -1 ||
          GeoAPI.normalize(place.type).indexOf(needle) !== -1 ||
          (region && GeoAPI.normalize(region.name).indexOf(needle) !== -1);
      });
    }

    function maxPan() {
      var z = state.zoom / 100;
      return {
        x: Math.max(0, stage.offsetWidth * z - canvas.clientWidth),
        y: Math.max(0, stage.offsetHeight * z - canvas.clientHeight)
      };
    }

    function centerPan() {
      var max = maxPan();
      state.panX = -max.x / 2;
      state.panY = -max.y / 2;
    }

    function applyZoom() {
      var max = maxPan();
      state.panX = Math.min(0, Math.max(-max.x, state.panX));
      state.panY = Math.min(0, Math.max(-max.y, state.panY));
      stage.style.transform = 'translate(' + state.panX + 'px, ' + state.panY + 'px) scale(' + (state.zoom / 100) + ')';
      canvas.classList.toggle('is-zoomed', state.zoom > 100);
      Geo.qsa('[data-zoom]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-zoom')) === state.zoom ? 'true' : 'false');
      });
    }

    function renderMap() {
      var pins = filteredPlaces();
      stage.innerHTML = GeoMapSVG.render({ pins: pins, activeId: state.activeRegion, pinLabels: true, chrome: true });
      countEl.textContent = Geo.num(pins.length) + ' địa danh' +
        (state.regionFilter ? ' · ' + (findRegion(state.regionFilter) || {}).name : '');
      applyZoom();
    }

    function showPlacePanel(place) {
      var region = findRegion(place.regionId);
      markExplored(place.regionId);
      panel.innerHTML = '<div class="card">' +
        '<div class="between"><h3>' + Geo.esc(place.name) + '</h3><span class="badge badge--primary">' + Geo.esc(place.type) + '</span></div>' +
        '<p class="small muted mt-2">' + Geo.esc(region ? region.name : '') + '</p>' +
        '<p class="mt-3">' + Geo.esc(place.desc) + '</p>' +
        '<dl class="detail-list mt-4">' +
        (place.role ? '<div><dt>Vai trò</dt><dd>' + Geo.esc(place.role) + '</dd></div>' : '') +
        '<div><dt>Diện tích vùng</dt><dd>' + (region ? Geo.num(region.area) + ' km²' : '—') + '</dd></div>' +
        '<div><dt>Dân số vùng</dt><dd>' + (region ? Geo.num(region.pop) + ' người' : '—') + '</dd></div>' +
        '<div><dt>Kinh tế</dt><dd>' + (region ? Geo.esc(region.economy) : '—') + '</dd></div>' +
        (place.links && place.links.length ? '<div><dt>Liên hệ</dt><dd>' + place.links.map(function (l) {
          return '• ' + Geo.esc(l);
        }).join('<br>') + '</dd></div>' : '') +
        '</dl>' +
        '<div class="flex flex-wrap mt-4"><a class="btn btn--sm btn--secondary" href="student-layers.html?region=' + encodeURIComponent(place.regionId) + '">Xem lớp chuyên đề</a>' +
        '<button class="btn btn--sm" type="button" data-show-region="' + place.regionId + '">Chi tiết vùng</button></div>' +
        '</div>';
      renderRelated(place.regionId);
    }

    function regionDef(id) {
      return (GeoMapSVG.regions || []).filter(function (r) { return r.id === id; })[0];
    }

    function regionFill(id) {
      var def = regionDef(id);
      return def ? def.fill : (id === 'r8' ? 'var(--map-sea-deep)' : 'var(--primary-soft)');
    }

    function suggestLayersForRegion(region) {
      var pairs = {
        r1: { layers: ['Dân cư', 'Kinh tế'], why: 'Đồng bằng bằng phẳng và lao động dồi dào kéo theo mật độ dân số cao nhất cả nước và GRDP khá.' },
        r2: { layers: ['Địa hình', 'Khí hậu'], why: 'Đồi núi cao hiểm trở làm nhiệt độ mùa đông xuống thấp, tạo thế mạnh thuỷ điện và cây ôn đới.' },
        r3: { layers: ['Địa hình', 'Khí hậu'], why: 'Dãy Trường Sơn chạy sát biển chi phối chế độ mưa thu đông và sự phân bố dân cư ven dải đồng bằng hẹp.' },
        r4: { layers: ['Khí hậu', 'Kinh tế'], why: 'Khí hậu khô nóng nhiều nắng gió thúc đẩy du lịch biển, điện gió – điện mặt trời và thuỷ sản.' },
        r5: { layers: ['Địa hình', 'Khí hậu'], why: 'Cao nguyên bazan xếp tầng kết hợp hai mùa mưa – khô rõ rệt rất thuận lợi cho cà phê, hồ tiêu.' },
        r6: { layers: ['Dân cư', 'Kinh tế'], why: 'Đô thị hóa nhanh và hạ tầng cảng biển biến vùng thành trung tâm công nghiệp – dịch vụ dẫn đầu đất liền.' },
        r7: { layers: ['Địa hình', 'Dân cư'], why: 'Đồng bằng thấp chằng chịt sông kênh định hình phân bố dân cư dọc bờ sông và thế mạnh lúa gạo – thuỷ sản.' },
        r8: { layers: ['Khí hậu', 'Kinh tế'], why: 'Khí hậu hải dương điều hòa và thềm lục địa rộng tạo điều kiện khai thác dầu khí, hải sản và du lịch đảo.' }
      };
      return pairs[region.id] || { layers: ['Khí hậu', 'Kinh tế'], why: 'Đối chiếu lớp tự nhiên với kinh tế để thấy mối liên hệ nhân – quả của vùng.' };
    }

    function buildAISummaryHTML(region) {
      var tip = suggestLayersForRegion(region);
      var density = densityText(region);
      var densityClause = density.charAt(0) === '—'
        ? 'vùng biển đảo rộng lớn nên mật độ dân số trên đất liền không phản ánh hết quy mô'
        : 'vùng có mật độ dân số <strong>' + Geo.esc(density) + '</strong>';
      return '<div class="ai-box mt-3" role="status">' +
        '<div class="between mb-2"><strong class="ai-title">' + Geo.icon('sparkles', 16) + ' AI tóm tắt &amp; gợi ý học tập</strong><span class="badge badge--primary">Offline</span></div>' +
        '<p class="small"><strong>Mối liên hệ nhân – quả:</strong> Nhờ đặc điểm <em>' + Geo.esc(region.terrain.toLowerCase()) + '</em> và khí hậu <em>' + Geo.esc(region.climate.toLowerCase()) + '</em>, ' + densityClause + ' và phát triển nổi bật <strong>' + Geo.esc(region.economy.toLowerCase()) + '</strong>' + (region.grdp ? ' (GRDP bình quân ước tính ' + Geo.num(region.grdp) + ' triệu đồng/người).' : '.') + '</p>' +
        (region.challenges ? '<p class="small mt-2"><strong>Vấn đề trọng tâm cần lưu ý:</strong> ' + Geo.esc(region.challenges) + '.</p>' : '') +
        '<p class="small mt-2"><strong>Gợi ý lớp bản đồ nên bật:</strong> <em>' + tip.layers.join(' + ') + '</em> — ' + Geo.esc(tip.why) + '</p>' +
        '<p class="hint mt-2">Phân tích tự động (mô phỏng offline từ dữ liệu bài học SGK Địa lí 12).</p>' +
        '</div>';
    }

    function showRegionPanel(region) {
      markExplored(region.id);
      var regionPlaces = places.filter(function (p) { return p.regionId === region.id; });
      var lessonCount = lessons.filter(function (l) { return l.regionId === region.id; }).length;
      panel.innerHTML = '<div class="card">' +
        '<div class="between"><h3 class="flex"><span class="legend-swatch" style="background:' + regionFill(region.id) + '"></span>' + Geo.esc(region.name) + '</h3><span class="badge badge--muted">' + Geo.num(regionPlaces.length) + ' pin</span></div>' +
        '<dl class="detail-list mt-3">' +
        '<div><dt>Diện tích</dt><dd>' + Geo.num(region.area) + ' km²</dd></div>' +
        '<div><dt>Dân số</dt><dd>' + Geo.num(region.pop) + ' người</dd></div>' +
        '<div><dt>Mật độ dân số</dt><dd>' + densityText(region) + '</dd></div>' +
        '<div><dt>Địa hình</dt><dd>' + Geo.esc(region.terrain) + '</dd></div>' +
        '<div><dt>Khí hậu</dt><dd>' + Geo.esc(region.climate) + '</dd></div>' +
        '<div><dt>Kinh tế</dt><dd>' + Geo.esc(region.economy) + '</dd></div>' +
        (region.grdp ? '<div><dt>GRDP bình quân</dt><dd>' + Geo.num(region.grdp) + ' triệu đồng/người (ước tính)</dd></div>' : '') +
        (region.provinces ? '<div><dt>Tỉnh/thành</dt><dd>' + Geo.esc(region.provinces) + '</dd></div>' : '') +
        (region.strengths ? '<div><dt>Thế mạnh</dt><dd>' + Geo.esc(region.strengths) + '</dd></div>' : '') +
        (region.challenges ? '<div><dt>Thách thức</dt><dd>' + Geo.esc(region.challenges) + '</dd></div>' : '') +
        '<div><dt>Bài học</dt><dd>' + Geo.num(lessonCount) + ' bài đã xuất bản</dd></div>' +
        '</dl>' +
        '<p class="small muted mt-3">Số liệu làm tròn phục vụ học tập, tham khảo Niên giám thống kê và SGK Địa lí 12.</p>' +
        '<div class="mt-3"><button class="btn btn--secondary btn--sm btn--block" type="button" data-ai-summary="' + region.id + '" aria-expanded="false">AI tóm tắt &amp; gợi ý lớp bản đồ</button><div id="ai-summary-slot"></div></div>' +
        (regionPlaces.length ? '<hr><p class="small muted mb-2">Địa danh trong vùng</p><div class="demo-list">' +
          regionPlaces.map(function (p) {
            return '<button class="demo-item" type="button" data-place-id="' + p.id + '"><span><span class="strong">' + Geo.esc(p.name) + '</span><br><span class="muted">' + Geo.esc(p.type) + '</span></span><span class="small muted">›</span></button>';
          }).join('') + '</div>' : '') +
        '<a class="btn btn--primary btn--sm btn--block mt-4" href="student-layers.html?region=' + encodeURIComponent(region.id) + '">Xem lớp chuyên đề</a>' +
        '</div>';
      renderRelated(region.id);
    }

    function showDefaultPanel() {
      if (state.search && !filteredPlaces().length) {
        panel.innerHTML = Geo.emptyHTML({
          icon: 'search', title: 'Không tìm thấy địa danh',
          text: 'Thử từ khoá khác hoặc bỏ lọc vùng.', actionLabel: 'Xoá tìm kiếm', actionAttr: 'data-clear-search'
        });
        return;
      }
      var activeRegions = regions.filter(function (r) { return r.status !== 'archived'; });
      panel.innerHTML = '<div class="card">' +
        '<div class="between"><h3>Bảy vùng và biển đảo</h3><span class="badge badge--muted">Chú giải</span></div>' +
        '<p class="small muted mt-2 mb-3">Chọn một vùng trên bản đồ hoặc trong danh sách để xem diện tích, dân số và bài học liên quan.</p>' +
        '<div class="map-legend">' + activeRegions.map(function (r) {
          return '<button class="map-legend-btn" type="button" data-show-region="' + r.id + '">' +
            '<span class="legend-swatch" style="background:' + regionFill(r.id) + '"></span>' +
            '<span class="grow">' + Geo.esc(r.name) + '</span>' +
            '<span class="small muted">' + Geo.num(r.area) + ' km²</span></button>';
        }).join('') + '</div>' +
        '<p class="small muted mt-4">Mẹo: rê chuột lên vùng để xem tên, dùng thanh zoom ở góc phải để phóng to bản đồ.</p>' +
        '</div>';
      relatedSection.hidden = true;
    }

    function renderRelated(regionId) {
      var regionLessons = lessons.filter(function (l) { return l.regionId === regionId; });
      relatedSection.hidden = false;
      if (!regionLessons.length) {
        relatedBody.innerHTML = Geo.emptyHTML({
          icon: 'book', title: 'Chưa có bài học cho vùng này',
          text: 'Bài học mới sẽ được giáo viên xuất bản sớm.', actionLabel: 'Làm quiz ôn tập', href: 'student-quiz.html'
        });
        return;
      }
      var lesson = regionLessons[0];
      relatedBody.innerHTML = '<div class="lesson-layout">' +
        '<div class="prose"><div class="between mb-2"><h3>' + Geo.esc(lesson.title) + '</h3>' + Geo.statusBadge(lesson.status) + '</div>' +
        '<p class="small muted mb-3">' + Geo.esc(lesson.summary) + '</p>' + Geo.lessonHTML(lesson.content) +
        '<div class="mt-3"><a class="btn btn--secondary btn--sm" href="student-quiz.html">Ôn tập bằng quiz</a></div></div>' +
        '<div class="map-canvas">' + GeoMapSVG.render({ activeId: regionId, pins: false }) + '</div>' +
        '</div>';
    }

    function selectRegion(regionId) {
      var region = findRegion(regionId);
      if (!region) return;
      state.activeRegion = regionId;
      state.activePlace = null;
      renderMap();
      showRegionPanel(region);
    }

    // Sự kiện bản đồ
    var suppressClickUntil = 0;
    canvas.addEventListener('click', function (e) {
      if (Date.now() < suppressClickUntil) { suppressClickUntil = 0; e.preventDefault(); return; }
      if (e.target.closest('[data-zoom]')) {
        state.zoom = Number(e.target.closest('[data-zoom]').getAttribute('data-zoom'));
        centerPan();
        applyZoom();
        return;
      }
      var pin = e.target.closest('.map-pin');
      if (pin) {
        var place = findPlace(pin.getAttribute('data-place-id'));
        if (place) {
          state.activePlace = place.id;
          state.activeRegion = place.regionId;
          renderMap();
          showPlacePanel(place);
        }
        return;
      }
      var regionEl = e.target.closest('[data-region-id]');
      if (regionEl) selectRegion(regionEl.getAttribute('data-region-id'));
    });

    canvas.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var target = e.target.closest('.map-pin, [data-region-id]');
      if (!target) return;
      e.preventDefault();
      target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    // Kéo để di chuyển bản đồ khi đã phóng to
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (state.zoom <= 100 || e.button !== 0 || e.target.closest('.map-zoom')) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, panX: state.panX, panY: state.panY, moved: false };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      canvas.classList.add('is-dragging');
      var max = maxPan();
      state.panX = Math.min(0, Math.max(-max.x, drag.panX + dx));
      state.panY = Math.min(0, Math.max(-max.y, drag.panY + dy));
      stage.style.transform = 'translate(' + state.panX + 'px, ' + state.panY + 'px) scale(' + (state.zoom / 100) + ')';
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) suppressClickUntil = Date.now() + 300;
      drag = null;
      canvas.classList.remove('is-dragging');
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    canvas.addEventListener('pointermove', function (e) {
      var pinEl = e.target.closest('.map-pin');
      var regionEl = e.target.closest('[data-region-id]');
      var text = '';
      if (pinEl) {
        var place = findPlace(pinEl.getAttribute('data-place-id'));
        if (place) text = place.name + ' · ' + place.type;
      } else if (regionEl) {
        var region = findRegion(regionEl.getAttribute('data-region-id'));
        if (region) text = region.name;
        else if (regionEl.getAttribute('data-region-id') === 'r8') text = 'Biển và hải đảo';
      }
      if (!text) { tooltip.classList.remove('is-visible'); return; }
      var rect = canvas.getBoundingClientRect();
      tooltip.textContent = text;
      tooltip.style.left = (e.clientX - rect.left) + 'px';
      tooltip.style.top = (e.clientY - rect.top) + 'px';
      tooltip.classList.add('is-visible');
    });
    canvas.addEventListener('pointerleave', function () { tooltip.classList.remove('is-visible'); });

    panel.addEventListener('click', function (e) {
      var aiBtn = e.target.closest('[data-ai-summary]');
      if (aiBtn) {
        var aiRegion = findRegion(aiBtn.getAttribute('data-ai-summary'));
        var slot = Geo.qs('#ai-summary-slot', panel);
        if (!aiRegion || !slot) return;
        var expanded = aiBtn.getAttribute('aria-expanded') === 'true';
        if (expanded) {
          slot.innerHTML = '';
          aiBtn.setAttribute('aria-expanded', 'false');
          aiBtn.textContent = 'AI tóm tắt & gợi ý lớp bản đồ';
        } else {
          slot.innerHTML = buildAISummaryHTML(aiRegion);
          aiBtn.setAttribute('aria-expanded', 'true');
          aiBtn.textContent = 'Ẩn phân tích AI';
        }
        return;
      }
      var placeBtn = e.target.closest('[data-place-id]');
      if (placeBtn) {
        var place = findPlace(placeBtn.getAttribute('data-place-id'));
        if (place) {
          state.activePlace = place.id;
          state.activeRegion = place.regionId;
          renderMap();
          showPlacePanel(place);
        }
        return;
      }
      var regionBtn = e.target.closest('[data-show-region]');
      if (regionBtn) {
        selectRegion(regionBtn.getAttribute('data-show-region'));
        return;
      }
      if (e.target.closest('[data-clear-search]')) {
        searchEl.value = '';
        state.search = '';
        state.regionFilter = '';
        filterEl.value = '';
        state.activeRegion = null;
        state.activePlace = null;
        renderMap();
        showDefaultPanel();
      }
    });

    searchEl.addEventListener('input', Geo.debounce(function () {
      state.search = searchEl.value.trim();
      renderMap();
      if (state.activePlace) {
        var still = findPlace(state.activePlace);
        if (still) showPlacePanel(still);
      } else if (state.search && !filteredPlaces().length) {
        showDefaultPanel();
      }
    }, 300));

    filterEl.addEventListener('change', function () {
      state.regionFilter = filterEl.value;
      state.activePlace = null;
      state.activeRegion = state.regionFilter || null;
      renderMap();
      if (state.regionFilter) showRegionPanel(findRegion(state.regionFilter));
      else showDefaultPanel();
    });

    var resetBtn = Geo.qs('#map-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      searchEl.value = '';
      filterEl.value = '';
      state = { zoom: 100, panX: 0, panY: 0, search: '', regionFilter: '', activeRegion: null, activePlace: null };
      renderMap();
      showDefaultPanel();
      Geo.toast('Đã đặt lại bản đồ.', 'info');
    });

    window.addEventListener('resize', Geo.debounce(function () {
      if (state.zoom > 100) { centerPan(); applyZoom(); }
    }, 150));

    function load() {
      canvas.setAttribute('aria-busy', 'true');
      stage.innerHTML = Geo.skeletonHTML(4, 3);
      countEl.textContent = 'Đang tải…';
      panel.innerHTML = '<div class="panel-empty">Đang tải bản đồ…</div>';
      Promise.all([
        GeoAPI.all('regions', { sort: 'name', dir: 'asc' }),
        GeoAPI.all('places'),
        GeoAPI.all('lessons', { where: { status: 'published' } })
      ]).then(function (res) {
        regions = res[0].items;
        places = res[1].items;
        lessons = res[2].items;

        filterEl.innerHTML = '<option value="">Tất cả vùng</option>' + regions.map(function (r) {
          return '<option value="' + r.id + '">' + Geo.esc(r.name) + '</option>';
        }).join('');

        var wantedRegion = params.get('region');
        if (wantedRegion && findRegion(wantedRegion)) {
          state.regionFilter = wantedRegion;
          filterEl.value = wantedRegion;
        }
        renderMap();
        canvas.removeAttribute('aria-busy');
        if (state.regionFilter) showRegionPanel(findRegion(state.regionFilter));
        else showDefaultPanel();
      }).catch(function (err) {
        canvas.removeAttribute('aria-busy');
        stage.innerHTML = Geo.errorHTML(err.message);
        countEl.textContent = '—';
        panel.innerHTML = '<div class="panel-empty">Không tải được bản đồ.</div>';
        var retry = stage.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
      });
    }

    load();
  });
})();
