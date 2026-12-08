/* error-404.js — điều chỉnh liên kết bảng điều khiển theo phiên đăng nhập */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var back = Geo.qs('#back-dashboard');
    if (!back) return;
    var session = GeoAPI.session();
    if (session) {
      back.textContent = 'Về bảng điều khiển';
      back.href = session.role === 'admin' ? 'admin-dashboard.html' : session.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
    }
  });
})();
