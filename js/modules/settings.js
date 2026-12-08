/* settings.js — lưu giao diện, tuỳ chọn thông báo và đổi mật khẩu */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var themeForm = Geo.qs('#theme-form');
    if (!themeForm) return;
    var me = GeoAPI.currentUser() || { id: 'guest' };

    function prefsKey() { return 'geoatlas.prefs.' + me.id; }

    /* ---------- Giao diện ---------- */
    var currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var themeRadio = Geo.qs('input[name="theme"][value="' + currentTheme + '"]', themeForm);
    if (themeRadio) themeRadio.checked = true;

    themeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var checked = Geo.qs('input[name="theme"]:checked', themeForm);
      if (!checked) return;
      if (checked.value === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('geoatlas.theme', checked.value); } catch (err) { /* bỏ qua */ }
      Geo.applyThemeButtons();
      Geo.toast('Đã lưu giao diện ' + (checked.value === 'dark' ? 'tối' : 'sáng') + '.');
    });

    /* ---------- Thông báo ---------- */
    var prefs = { assignments: true, grades: true, system: true };
    try {
      var stored = localStorage.getItem(prefsKey());
      if (stored) prefs = Object.assign(prefs, JSON.parse(stored));
    } catch (err) { /* bỏ qua */ }
    Geo.qs('#pref-assignments').checked = prefs.assignments !== false;
    Geo.qs('#pref-grades').checked = prefs.grades !== false;
    Geo.qs('#pref-system').checked = prefs.system !== false;

    Geo.qs('#notify-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var next = {
        assignments: Geo.qs('#pref-assignments').checked,
        grades: Geo.qs('#pref-grades').checked,
        system: Geo.qs('#pref-system').checked
      };
      try { localStorage.setItem(prefsKey(), JSON.stringify(next)); } catch (err) {
        Geo.toast('Trình duyệt không cho lưu tuỳ chọn.', 'error');
        return;
      }
      Geo.toast('Đã lưu tuỳ chọn thông báo.');
    });

    /* ---------- Mật khẩu ---------- */
    var form = Geo.qs('#password-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var currentEl = Geo.qs('#pw-current');
      var newEl = Geo.qs('#pw-new');
      var confirmEl = Geo.qs('#pw-confirm');
      [currentEl, newEl, confirmEl].forEach(Geo.clearFieldError);
      var ok = true;
      if (!currentEl.value) { Geo.fieldError(currentEl, 'Vui lòng nhập mật khẩu hiện tại.'); ok = false; }
      if (newEl.value.length < 6) { Geo.fieldError(newEl, 'Mật khẩu mới cần ít nhất 6 ký tự.'); ok = false; }
      else if (newEl.value === currentEl.value) { Geo.fieldError(newEl, 'Mật khẩu mới cần khác mật khẩu hiện tại.'); ok = false; }
      if (confirmEl.value !== newEl.value) { Geo.fieldError(confirmEl, 'Mật khẩu nhập lại chưa khớp.'); ok = false; }
      if (!ok) return;
      var btn = Geo.qs('#pw-submit');
      Geo.setBusy(btn, true, 'Đang cập nhật...');
      GeoAPI.changePassword(me.id, currentEl.value, newEl.value).then(function () {
        Geo.setBusy(btn, false);
        form.reset();
        Geo.toast('Đã đổi mật khẩu. Hãy dùng mật khẩu mới ở lần đăng nhập sau.');
      }).catch(function (err) {
        Geo.setBusy(btn, false);
        if (err.message.indexOf('hiện tại') !== -1) Geo.fieldError(currentEl, err.message);
        else Geo.toast(err.message, 'error');
      });
    });
  });
})();
