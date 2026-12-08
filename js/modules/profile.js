/* profile.js — hiển thị và cập nhật hồ sơ của người dùng đang đăng nhập */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var bodyEl = Geo.qs('#profile-body');
    if (!bodyEl) return;
    var errEl = Geo.qs('#profile-error');
    var me = GeoAPI.currentUser();
    if (!me) return;

    function renderFacts(user) {
      var rows = [
        ['Email', Geo.esc(user.email)],
        ['Vai trò', Geo.roleLabel(user.role)],
        ['Lớp', Geo.esc(user.klass || '—')],
        ['Trạng thái', Geo.statusBadge(user.status)],
        ['Ngày tạo', Geo.date(user.createdAt)],
        ['Đăng nhập cuối', user.lastLogin ? Geo.dateTime(user.lastLogin) : 'Chưa đăng nhập']
      ];
      if (user.role === 'student') {
        rows.splice(3, 0, ['Điểm trung bình', user.avgScore === null || user.avgScore === undefined ? '—' : Geo.num(user.avgScore, 1) + ' / 10']);
      }
      Geo.qs('#profile-facts').innerHTML = rows.map(function (row) {
        return '<div><dt>' + Geo.esc(row[0]) + '</dt><dd>' + row[1] + '</dd></div>';
      }).join('');
    }

    function renderHeader(user) {
      Geo.qs('#profile-avatar').textContent = Geo.initials(user.name);
      Geo.qs('#profile-name').textContent = user.name;
      Geo.qs('#profile-email').textContent = user.email;
      Geo.qs('#profile-badges').innerHTML = Geo.roleBadge(user.role) + Geo.statusBadge(user.status);
      renderFacts(user);
    }

    function renderForm(user) {
      var wrap = Geo.qs('#profile-form-wrap');
      wrap.innerHTML = '<form id="profile-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="field field--full"><label for="pf-name">Họ và tên</label><input class="input" id="pf-name" autocomplete="name" required value="' + Geo.esc(user.name) + '"></div>' +
        '<div class="field field--full"><label for="pf-email">Email</label><input class="input" id="pf-email" type="email" autocomplete="email" required value="' + Geo.esc(user.email) + '">' +
        '<p class="hint">Email cũng là tên đăng nhập. Hãy thông báo cho giáo viên nếu bạn đổi email.</p></div>' +
        '<div class="field"><label for="pf-role">Vai trò</label><input class="input" id="pf-role" value="' + Geo.esc(Geo.roleLabel(user.role)) + '" disabled></div>' +
        '<div class="field"><label for="pf-class">Lớp</label><input class="input" id="pf-class" value="' + Geo.esc(user.klass || 'Không xếp lớp') + '" disabled></div>' +
        '</div>' +
        '<div class="between mt-2"><p class="small muted">Thay đổi vai trò hoặc lớp cần quản trị viên thực hiện.</p>' +
        '<button class="btn btn--primary" type="submit" form="profile-form">Lưu thay đổi</button></div>' +
        '</form>';

      var form = Geo.qs('#profile-form', wrap);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameEl = Geo.qs('#pf-name', form);
        var emailEl = Geo.qs('#pf-email', form);
        [nameEl, emailEl].forEach(Geo.clearFieldError);
        var name = nameEl.value.trim();
        var email = emailEl.value.trim().toLowerCase();
        var ok = true;
        if (name.length < 2) { Geo.fieldError(nameEl, 'Vui lòng nhập họ tên đầy đủ.'); ok = false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { Geo.fieldError(emailEl, 'Email chưa đúng định dạng.'); ok = false; }
        if (!ok) return;
        var btn = form.querySelector('[form="profile-form"]');
        Geo.setBusy(btn, true, 'Đang lưu...');
        GeoAPI.all('users', { includeArchived: true }).then(function (res) {
          var duplicate = res.items.some(function (u) {
            return u.id !== me.id && String(u.email).toLowerCase() === email;
          });
          if (duplicate) {
            Geo.setBusy(btn, false);
            Geo.fieldError(emailEl, 'Email này đã được sử dụng cho tài khoản khác.');
            return null;
          }
          return GeoAPI.update('users', me.id, { name: name, email: email });
        }).then(function (saved) {
          if (!saved) return;
          me = saved;
          GeoAPI.updateSession({ name: saved.name, email: saved.email });
          renderHeader(saved);
          renderForm(saved);
          Geo.toast('Đã cập nhật hồ sơ cá nhân.');
        }).catch(function (err) {
          Geo.setBusy(btn, false);
          Geo.toast(err.message, 'error');
        });
      });
    }

    function renderActivity(activity) {
      var el = Geo.qs('#profile-activity');
      if (!activity.length) {
        el.innerHTML = Geo.emptyHTML({ icon: 'clock', title: 'Chưa có hoạt động', text: 'Các thao tác của bạn sẽ được ghi nhận tại đây.' });
        return;
      }
      el.innerHTML = '<div class="activity-list">' + activity.slice(0, 6).map(function (a) {
        return '<div class="activity-item">' +
          '<span class="avatar">' + Geo.esc(Geo.initials(me.name)) + '</span>' +
          '<div class="grow"><div class="cell-main">' + Geo.esc(a.action) + '</div>' +
          '<div class="cell-sub">' + Geo.esc(a.target) + '</div></div>' +
          '<span class="small muted">' + Geo.date(a.at) + '</span></div>';
      }).join('') + '</div>';
    }

    function loadActivity() {
      GeoAPI.all('activity', { where: { actorId: me.id }, sort: 'at', dir: 'desc' })
        .then(function (res) { renderActivity(res.items); })
        .catch(function (err) {
          Geo.qs('#profile-activity').innerHTML = Geo.errorHTML(err.message);
        });
    }

    function load() {
      errEl.hidden = true;
      bodyEl.hidden = false;
      renderHeader(me);
      renderForm(me);
      loadActivity();
    }

    load();
  });
})();
