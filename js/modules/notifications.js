/* notifications.js — danh sách thông báo, tìm kiếm, lọc và đánh dấu đã đọc */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var listEl = Geo.qs('#notification-list');
    if (!listEl) return;
    var countEl = Geo.qs('#notification-count');
    var pagerEl = Geo.qs('#notification-pager');
    var searchEl = Geo.qs('#notify-search');
    var filterEl = Geo.qs('#notify-filter');
    var sortEl = Geo.qs('#notify-sort');
    var markAllBtn = Geo.qs('#mark-all');
    var summaryEl = Geo.qs('#notify-summary');
    var state = { page: 1, search: '', filter: '', sort: 'desc' };
    var unreadTotal = 0;

    function whereClause() {
      if (state.filter === 'unread') return { read: false };
      if (state.filter === 'read') return { read: true };
      return null;
    }

    function loading() {
      listEl.setAttribute('aria-busy', 'true');
      listEl.innerHTML = '<div class="skeleton" style="padding: var(--sp-5)">' +
        '<div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      countEl.textContent = 'Đang tải…';
      pagerEl.innerHTML = '';
    }

    function renderPager(total, pages) {
      if (!total) { pagerEl.innerHTML = ''; return; }
      var start = (state.page - 1) * 8 + 1;
      var end = Math.min(state.page * 8, total);
      var nums = [];
      var from = Math.max(1, state.page - 2), to = Math.min(pages, from + 4);
      from = Math.max(1, to - 4);
      for (var p = from; p <= to; p++) nums.push(p);
      pagerEl.innerHTML = '<div class="pager-info">Hiển thị ' + Geo.num(start) + '–' + Geo.num(end) + ' trong ' + Geo.num(total) + '</div>' +
        '<div class="pager-btns">' +
        '<button class="page-btn" type="button" data-page="' + (state.page - 1) + '"' + (state.page <= 1 ? ' disabled' : '') + ' aria-label="Trang trước">' + Geo.icon('chevronLeft', 16) + '</button>' +
        nums.map(function (n) {
          return '<button class="page-btn" type="button" data-page="' + n + '"' + (n === state.page ? ' aria-current="page"' : '') + '>' + n + '</button>';
        }).join('') +
        '<button class="page-btn" type="button" data-page="' + (state.page + 1) + '"' + (state.page >= pages ? ' disabled' : '') + ' aria-label="Trang sau">' + Geo.icon('chevronRight', 16) + '</button>' +
        '</div>';
    }

    function renderList(items) {
      if (!items.length) {
        var filtered = !!state.search || !!state.filter;
        listEl.innerHTML = filtered
          ? Geo.emptyHTML({ icon: 'search', title: 'Không tìm thấy thông báo', text: 'Thử từ khoá khác hoặc bỏ bộ lọc trạng thái.', actionLabel: 'Xoá bộ lọc', actionAttr: 'data-clear' })
          : Geo.emptyHTML({ icon: 'bell', title: 'Chưa có thông báo', text: 'Thông báo về bài tập, điểm số và nhà trường sẽ xuất hiện tại đây.' });
        return;
      }
      listEl.innerHTML = '<div class="notification-list">' + items.map(function (n) {
        return '<article class="notification-item' + (n.read ? '' : ' is-unread') + '">' +
          '<span class="notification-icon" aria-hidden="true">' + Geo.icon(n.read ? 'bell' : 'mail', 18) + '</span>' +
          '<div class="notification-body">' +
          '<div class="between"><h3>' + Geo.esc(n.title) + '</h3>' +
          '<span class="small muted">' + Geo.dateTime(n.at) + '</span></div>' +
          '<p>' + Geo.esc(n.body) + '</p>' +
          '</div>' +
          '<div class="notification-meta">' +
          (!n.read
            ? '<button class="btn btn--secondary btn--sm" type="button" data-read="' + Geo.esc(n.id) + '" aria-label="Đánh dấu đã đọc: ' + Geo.esc(n.title) + '">Đã đọc</button>'
            : '<span class="badge badge--muted">Đã đọc</span>') +
          '</div></article>';
      }).join('') + '</div>';
    }

    function updateSummary() {
      summaryEl.textContent = unreadTotal
        ? 'Bạn có ' + Geo.num(unreadTotal) + ' thông báo chưa đọc.'
        : 'Bạn đã đọc hết thông báo.';
      markAllBtn.disabled = unreadTotal === 0;
    }

    function load() {
      loading();
      Promise.all([
        GeoAPI.list('notifications', {
          search: state.search,
          searchIn: ['title', 'body'],
          where: whereClause() || undefined,
          sort: 'at',
          dir: state.sort,
          page: state.page,
          perPage: 8
        }),
        GeoAPI.count('notifications', { read: false })
      ]).then(function (res) {
        var result = res[0];
        unreadTotal = res[1];
        state.page = result.page;
        renderList(result.items);
        countEl.textContent = Geo.num(result.total) + ' thông báo';
        renderPager(result.total, result.pages);
        listEl.removeAttribute('aria-busy');
        updateSummary();
        Geo.showUnread();
      }).catch(function (err) {
        listEl.removeAttribute('aria-busy');
        listEl.innerHTML = Geo.errorHTML(err.message);
        var retry = listEl.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
        countEl.textContent = '—';
        pagerEl.innerHTML = '';
        summaryEl.textContent = 'Không tải được thông báo.';
        markAllBtn.disabled = true;
      });
    }

    searchEl.addEventListener('input', Geo.debounce(function () {
      state.search = searchEl.value.trim();
      state.page = 1;
      load();
    }, 300));

    filterEl.addEventListener('change', function () {
      state.filter = filterEl.value;
      state.page = 1;
      load();
    });

    sortEl.addEventListener('change', function () {
      state.sort = sortEl.value;
      state.page = 1;
      load();
    });

    listEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-clear]')) {
        searchEl.value = '';
        filterEl.value = '';
        state.search = '';
        state.filter = '';
        state.page = 1;
        load();
        return;
      }
      var pageBtn = e.target.closest('.page-btn[data-page]');
      if (pageBtn && !pageBtn.disabled) {
        state.page = parseInt(pageBtn.getAttribute('data-page'), 10) || 1;
        load();
        return;
      }
      var readBtn = e.target.closest('[data-read]');
      if (readBtn) {
        var id = readBtn.getAttribute('data-read');
        readBtn.disabled = true;
        GeoAPI.update('notifications', id, { read: true }).then(function () {
          Geo.toast('Đã đánh dấu thông báo là đã đọc.');
          load();
        }).catch(function (err) {
          readBtn.disabled = false;
          Geo.toast(err.message, 'error');
        });
      }
    });

    pagerEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.page-btn[data-page]');
      if (!btn || btn.disabled) return;
      state.page = parseInt(btn.getAttribute('data-page'), 10) || 1;
      load();
    });

    markAllBtn.addEventListener('click', function () {
      if (!unreadTotal) return;
      Geo.setBusy(markAllBtn, true, 'Đang xử lý...');
      GeoAPI.all('notifications', { where: { read: false } }).then(function (res) {
        return Promise.all(res.items.map(function (n) { return GeoAPI.update('notifications', n.id, { read: true }); }));
      }).then(function () {
        Geo.setBusy(markAllBtn, false);
        Geo.toast('Đã đánh dấu tất cả thông báo là đã đọc.');
        load();
      }).catch(function (err) {
        Geo.setBusy(markAllBtn, false);
        Geo.toast(err.message, 'error');
      });
    });

    load();
  });
})();
