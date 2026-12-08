/* auth-login.js — đăng nhập demo, validate inline và điều hướng theo vai trò */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = Geo.qs('#login-form');
    if (!form) return;
    var email = Geo.qs('#login-email');
    var password = Geo.qs('#login-password');
    var submit = Geo.qs('#btn-login');
    var toggle = Geo.qs('#toggle-password');
    var homeByRole = {
      student: 'student-dashboard.html',
      teacher: 'teacher-dashboard.html',
      admin: 'admin-dashboard.html'
    };

    if (toggle) {
      toggle.innerHTML = Geo.icon('eye', 18);
      toggle.addEventListener('click', function () {
        var show = password.type === 'password';
        password.type = show ? 'text' : 'password';
        toggle.innerHTML = Geo.icon(show ? 'eyeOff' : 'eye', 18);
        toggle.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
        toggle.setAttribute('aria-pressed', show ? 'true' : 'false');
        password.focus();
      });
    }

    [email, password].forEach(function (input) {
      input.addEventListener('input', function () { Geo.clearFieldError(input); });
    });

    function validate() {
      var ok = true;
      if (!email.value.trim()) {
        Geo.fieldError(email, 'Vui lòng nhập email.');
        ok = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        Geo.fieldError(email, 'Email chưa đúng định dạng.');
        ok = false;
      }
      if (!password.value) {
        Geo.fieldError(password, 'Vui lòng nhập mật khẩu.');
        ok = false;
      } else if (password.value.length < 6) {
        Geo.fieldError(password, 'Mật khẩu cần ít nhất 6 ký tự.');
        ok = false;
      }
      return ok;
    }

    Geo.qsa('[data-demo-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        email.value = btn.getAttribute('data-demo-email');
        password.value = '123456';
        Geo.clearFieldError(email);
        Geo.clearFieldError(password);
        submit.focus();
        Geo.toast('Đã điền tài khoản demo.', 'info');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      Geo.setBusy(submit, true, 'Đang đăng nhập…');
      GeoAPI.login(email.value.trim(), password.value).then(function (session) {
        Geo.toast('Đăng nhập thành công. Đang mở bảng điều khiển…');
        setTimeout(function () {
          location.href = homeByRole[session.role] || 'student-dashboard.html';
        }, 500);
      }).catch(function (err) {
        Geo.setBusy(submit, false);
        Geo.fieldError(password, err.message);
        Geo.toast(err.message, 'error');
        password.focus();
      });
    });

    var session = GeoAPI.session();
    if (session) {
      Geo.toast('Bạn đang đăng nhập là ' + session.name + '.', 'info');
    }
  });
})();
