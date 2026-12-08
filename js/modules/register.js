/* register.js — đăng ký tài khoản mới với kiểm tra trùng email và điều khoản */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = Geo.qs('#register-form');
    if (!form) return;
    var name = Geo.qs('#reg-name');
    var email = Geo.qs('#reg-email');
    var password = Geo.qs('#reg-password');
    var role = Geo.qs('#reg-role');
    var klass = Geo.qs('#reg-klass');
    var klassField = Geo.qs('#klass-field');
    var terms = Geo.qs('#reg-terms');
    var termsBtn = Geo.qs('#terms-btn');
    var submit = Geo.qs('#btn-register');

    [name, email, password].forEach(function (input) {
      input.addEventListener('input', function () { Geo.clearFieldError(input); });
    });
    klass.addEventListener('change', function () { Geo.clearFieldError(klass); });
    terms.addEventListener('change', function () { Geo.qs('#err-terms').classList.remove('is-visible'); });

    function syncKlass() {
      var isStudent = role.value === 'student';
      klassField.hidden = !isStudent;
      klass.required = isStudent;
      if (!isStudent) klass.value = '';
    }
    role.addEventListener('change', syncKlass);
    syncKlass();

    if (termsBtn) termsBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      Geo.openModal({
        title: 'Điều khoản sử dụng',
        body: '<p>GeoAtlas là sản phẩm học tập của đồ án CSE122, dữ liệu chỉ phục vụ minh hoạ.</p>' +
          '<p class="mt-3">Tài khoản demo dùng chung mật khẩu 123456. Không nhập thông tin cá nhân thật.</p>',
        footer: '<button class="btn btn--primary" type="button" data-modal-close>Đã hiểu</button>'
      });
    });

    function validate() {
      var ok = true;
      if (!name.value.trim()) { Geo.fieldError(name, 'Vui lòng nhập họ tên.'); ok = false; }
      else if (name.value.trim().length < 2) { Geo.fieldError(name, 'Họ tên cần ít nhất 2 ký tự.'); ok = false; }

      if (!email.value.trim()) { Geo.fieldError(email, 'Vui lòng nhập email.'); ok = false; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { Geo.fieldError(email, 'Email chưa đúng định dạng.'); ok = false; }

      if (!password.value) { Geo.fieldError(password, 'Vui lòng nhập mật khẩu.'); ok = false; }
      else if (password.value.length < 6) { Geo.fieldError(password, 'Mật khẩu cần ít nhất 6 ký tự.'); ok = false; }

      if (role.value === 'student' && !klass.value) {
        Geo.fieldError(klass, 'Vui lòng chọn lớp.');
        ok = false;
      }
      if (!terms.checked) {
        var err = Geo.qs('#err-terms');
        err.textContent = 'Bạn cần đồng ý điều khoản để tiếp tục.';
        err.classList.add('is-visible');
        ok = false;
      }
      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      Geo.setBusy(submit, true, 'Đang tạo tài khoản…');
      var normalized = GeoAPI.normalize(email.value.trim());
      GeoAPI.all('users', { search: email.value.trim(), searchIn: ['email'] }).then(function (res) {
        var duplicate = res.items.some(function (user) { return GeoAPI.normalize(user.email) === normalized; });
        if (duplicate) {
          Geo.setBusy(submit, false);
          Geo.fieldError(email, 'Email này đã được sử dụng.');
          email.focus();
          return;
        }
        return GeoAPI.create('users', {
          name: name.value.trim(),
          email: email.value.trim(),
          role: role.value,
          klass: role.value === 'student' ? klass.value : null,
          status: 'active',
          avgScore: null,
          lastLogin: null
        }).then(function () {
          Geo.setBusy(submit, false);
          Geo.toast('Tạo tài khoản thành công. Đang chuyển tới đăng nhập…');
          setTimeout(function () { location.href = 'login.html'; }, 900);
        });
      }).catch(function (err) {
        Geo.setBusy(submit, false);
        Geo.toast(err.message, 'error');
      });
    });
  });
})();
