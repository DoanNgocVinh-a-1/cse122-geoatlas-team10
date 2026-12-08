/* auth-forgot.js — gửi yêu cầu đặt lại mật khẩu mô phỏng và xác nhận gửi */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = Geo.qs('#forgot-form');
    if (!form) return;
    var email = Geo.qs('#forgot-email');
    var submit = Geo.qs('#btn-forgot');
    var done = Geo.qs('#forgot-done');
    var sentTo = Geo.qs('#forgot-sent-to');
    var resend = Geo.qs('#btn-resend');

    email.addEventListener('input', function () { Geo.clearFieldError(email); });

    function send() {
      if (!email.value.trim()) {
        Geo.fieldError(email, 'Vui lòng nhập email.');
        email.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        Geo.fieldError(email, 'Email chưa đúng định dạng.');
        email.focus();
        return;
      }
      Geo.setBusy(submit, true, 'Đang gửi…');
      GeoAPI.all('users', { search: email.value.trim(), searchIn: ['email'] }).then(function () {
        Geo.setBusy(submit, false);
        sentTo.textContent = email.value.trim();
        form.hidden = true;
        done.hidden = false;
        Geo.toast('Đã gửi hướng dẫn đặt lại mật khẩu.');
      }).catch(function (err) {
        Geo.setBusy(submit, false);
        Geo.toast(err.message, 'error');
      });
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); send(); });

    if (resend) resend.addEventListener('click', function () {
      resend.disabled = true;
      Geo.toast('Đã gửi lại hướng dẫn.', 'info');
      setTimeout(function () { resend.disabled = false; }, 1200);
    });
  });
})();
