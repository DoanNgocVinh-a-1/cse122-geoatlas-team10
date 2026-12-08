/* error-403.js — giải thích lỗi quyền truy cập theo vai trò yêu cầu */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var text = Geo.qs('#forbidden-text');
    var hint = Geo.qs('#forbidden-hint');
    var back = Geo.qs('#back-dashboard');
    if (!text) return;

    var params = new URLSearchParams(location.search);
    var need = params.get('need');
    var roleNames = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị viên' };

    if (need && roleNames[need]) {
      text.textContent = 'Trang này chỉ dành cho vai trò ' + roleNames[need] + '.';
    }

    var session = GeoAPI.session();
    if (session) {
      hint.textContent = 'Bạn đang đăng nhập là ' + session.name + ' (' + Geo.roleLabel(session.role) + ').';
      var home = session.role === 'admin' ? 'admin-dashboard.html' : session.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
      back.href = home;
      back.hidden = false;
    } else {
      hint.textContent = 'Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết.';
      back.hidden = true;
    }
  });
})();
