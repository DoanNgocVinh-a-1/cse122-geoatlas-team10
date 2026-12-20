/* main.js — khung shell duy nhất, icon, thành phần dùng chung và tiện ích GeoAtlas */
(function () {
  'use strict';

  var html = document.documentElement;

  try {
    if (localStorage.getItem('geoatlas.theme') === 'dark') html.setAttribute('data-theme', 'dark');
  } catch (err) { /* bỏ qua */ }

  var ICON_PATHS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
    layers: '<path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="m2 13 10 5 10-5"/><path d="m2 18 10 5 10-5"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.2-3 4"/><path d="M12 17h.01"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"/>',
    pin: '<path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/>',
    chart: '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    sparkles: '<path d="M12 3.5l1.7 4.3 4.3 1.7-4.3 1.7L12 15.5l-1.7-4.3L6 9.5l4.3-1.7L12 3.5z"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 0 0-18Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.9 17.9A10 10 0 0 1 1 12s4-8 11-8a10 10 0 0 1 5 1.3"/><path d="M9.9 4.2A10 10 0 0 1 23 12a10 10 0 0 1-2.1 3"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="m1 1 22 22"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    refresh: '<path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.85-3.36L23 10"/><path d="M1 14l4.65 4.36A9 9 0 0 0 20.5 15"/>',
    play: '<path d="m5 3 14 9-14 9V3Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.2 13.3 7 22l5-3 5 3-1.2-8.7"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1Z"/><path d="M4 22v-7"/>',
    checkCircle: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m9 11 3 3L22 4"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
    home: '<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.2 6.2-6.2 2.2 2.2-6.2Z"/>'
  };

  function icon(name, size, extraClass) {
    var body = ICON_PATHS[name] || ICON_PATHS.info;
    var s = size || 20;
    return '<svg class="icon ' + (extraClass || '') + '" width="' + s + '" height="' + s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  var NAV = {
    student: {
      label: 'Học sinh',
      groups: [{
        label: 'Học tập', items: [
          { key: 'student-dashboard', href: 'student-dashboard.html', label: 'Bảng điều khiển', icon: 'grid' },
          { key: 'student-map', href: 'student-map.html', label: 'Bản đồ tương tác', icon: 'map' },
          { key: 'student-layers', href: 'student-layers.html', label: 'Lớp chuyên đề', icon: 'layers' },
          { key: 'student-textbook', href: 'student-textbook.html', label: 'Giáo trình', icon: 'book' },
          { key: 'student-quiz', href: 'student-quiz.html', label: 'Quiz ôn tập', icon: 'quiz' },
          { key: 'student-submission', href: 'student-submission.html', label: 'Nộp bài', icon: 'file' }
        ]
      }]
    },
    teacher: {
      label: 'Giáo viên',
      groups: [{
        label: 'Giảng dạy', items: [
          { key: 'teacher-dashboard', href: 'teacher-dashboard.html', label: 'Bảng điều khiển', icon: 'grid' },
          { key: 'teacher-region-manage', href: 'teacher-region-manage.html', label: 'Vùng & địa danh', icon: 'pin' },
          { key: 'teacher-map-build', href: 'teacher-map-build.html', label: 'Dựng bản đồ', icon: 'map' },
          { key: 'teacher-lesson-build', href: 'teacher-lesson-build.html', label: 'Soạn bài học', icon: 'book' },
          { key: 'teacher-assignment', href: 'teacher-assignment.html', label: 'Giao & chấm bài', icon: 'file' }
        ]
      }]
    },
    admin: {
      label: 'Quản trị viên',
      groups: [{
        label: 'Quản trị', items: [
          { key: 'admin-dashboard', href: 'admin-dashboard.html', label: 'Bảng điều khiển', icon: 'grid' },
          { key: 'admin-user-management', href: 'admin-user-management.html', label: 'Quản lý tài khoản', icon: 'users' },
          { key: 'admin-config', href: 'admin-config.html', label: 'Cấu hình', icon: 'settings' }
        ]
      }]
    }
  };

  var PERSONAL_NAV = [
    { key: 'profile', href: 'profile.html', label: 'Hồ sơ', icon: 'user' },
    { key: 'notifications', href: 'notifications.html', label: 'Thông báo', icon: 'bell' },
    { key: 'settings', href: 'settings.html', label: 'Cài đặt', icon: 'settings' }
  ];

  var ROLE_LABEL = { admin: 'Quản trị viên', teacher: 'Giáo viên', student: 'Học sinh', guest: 'Khách' };
  var ROLE_CLASS = { admin: 'violet', teacher: 'info', student: 'primary', guest: 'muted' };

  var STATUS_MAP = {
    active: ['Đang hoạt động', 'success'],
    inactive: ['Vô hiệu hóa', 'muted'],
    archived: ['Đã lưu trữ', 'muted'],
    submitted: ['Chờ chấm', 'warning'],
    graded: ['Đã chấm', 'success'],
    late: ['Nộp muộn', 'warning'],
    open: ['Đang mở', 'success'],
    closed: ['Đã đóng', 'muted'],
    published: ['Xuất bản', 'success'],
    draft: ['Nháp', 'warning'],
    pending: ['Đang chờ', 'warning'],
    rejected: ['Bị từ chối', 'danger'],
    completed: ['Hoàn thành', 'success']
  };

  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function num(value, digits) {
    if (value === null || value === undefined || value === '' || isNaN(Number(value))) return '—';
    var d = digits || 0;
    return Number(value).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function date(value) {
    if (!value) return '—';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '—';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function dateTime(value) {
    if (!value) return '—';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '—';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' · ' + date(value);
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/);
    if (!parts.length || !parts[0]) return 'GA';
    return (parts[parts.length - 1][0] + (parts.length > 1 ? parts[0][0] : '')).toUpperCase();
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function roleLabel(role) { return ROLE_LABEL[role] || 'Khách'; }

  function roleBadge(role) {
    return '<span class="badge badge--' + (ROLE_CLASS[role] || 'muted') + '">' + esc(roleLabel(role)) + '</span>';
  }

  function statusBadge(status) {
    var item = STATUS_MAP[status] || [status || '—', 'muted'];
    return '<span class="badge badge--' + item[1] + '">' + esc(item[0]) + '</span>';
  }

  function emptyHTML(cfg) {
    cfg = cfg || {};
    var action = '';
    if (cfg.actionLabel) {
      if (cfg.href) action = '<a class="btn btn--secondary btn--sm" href="' + esc(cfg.href) + '">' + esc(cfg.actionLabel) + '</a>';
      else action = '<button class="btn btn--secondary btn--sm" type="button" ' + (cfg.actionAttr || 'data-empty-action') + '>' + esc(cfg.actionLabel) + '</button>';
    }
    return '<div class="empty-state"><div class="empty-icon">' + icon(cfg.icon || 'search', 48) + '</div>' +
      '<h3>' + esc(cfg.title || 'Chưa có dữ liệu') + '</h3>' +
      '<p>' + esc(cfg.text || 'Nội dung sẽ xuất hiện tại đây khi có dữ liệu.') + '</p>' + action + '</div>';
  }

  function errorHTML(message) {
    return '<div class="error-state"><div class="empty-icon">' + icon('alert', 48) + '</div>' +
      '<h3>Không tải được dữ liệu</h3><p class="muted">' + esc(message || 'Đã có lỗi khi kết nối máy chủ.') + '</p>' +
      '<button class="btn btn--secondary btn--sm" type="button" data-retry>' + icon('refresh', 16) + ' Thử lại</button></div>';
  }

  function imageFigure(key, caption, variant) {
    var meta = ((window.GEO_DB && window.GEO_DB.quizImages) || {})[key];
    if (!meta) return '';
    var license = meta.licenseUrl
      ? '<a href="' + esc(meta.licenseUrl) + '" target="_blank" rel="noopener">' + esc(meta.license) + '</a>'
      : esc(meta.license);
    return '<figure class="lesson-figure' + (variant === 'nho' ? ' lesson-figure--nho' : '') + '">' +
      '<img src="../assets/quiz/' + esc(meta.file) + '" alt="' + esc(meta.alt) + '" loading="lazy">' +
      '<figcaption>' +
      (caption ? '<span class="lesson-figure__caption">' + esc(caption) + '</span> ' : '') +
      '<span class="lesson-figure__credit">Ảnh: ' + esc(meta.author) + ' · ' + license +
      ' · <a href="' + esc(meta.source) + '" target="_blank" rel="noopener">Wikimedia Commons</a></span>' +
      '</figcaption></figure>';
  }

  var HUB_POS = [{ x: 20, y: 24 }, { x: 420, y: 24 }, { x: 20, y: 232 }, { x: 420, y: 232 }];

  function hubDiagram(cfg) {
    var boxW = 200, boxH = 64, lines = '', boxes = '';
    for (var i = 0; i < 4; i++) {
      var p = HUB_POS[i], item = cfg.items[i];
      var cx = p.x + boxW / 2, cy = p.y + boxH / 2;
      lines += '<line x1="320" y1="160" x2="' + cx + '" y2="' + cy + '" stroke="#9CC9BA" stroke-width="1.5"/>';
      boxes += '<rect x="' + p.x + '" y="' + p.y + '" width="' + boxW + '" height="' + boxH + '" rx="9" fill="#F3FAF7" stroke="#0FA37F" stroke-width="1.2"/>' +
        '<text x="' + cx + '" y="' + (p.y + 27) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0B3B2E">' + item[0] + '</text>' +
        '<text x="' + cx + '" y="' + (p.y + 47) + '" text-anchor="middle" font-size="10.5" fill="#5B6B66">' + item[1] + '</text>';
    }
    return '<svg viewBox="0 0 640 320" role="img">' + lines +
      '<rect x="225" y="128" width="190" height="64" rx="12" fill="#0FA37F"/>' +
      '<text x="320" y="156" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">' + cfg.center + '</text>' +
      '<text x="320" y="176" text-anchor="middle" font-size="10.5" fill="#D7F0E8">' + cfg.sub + '</text>' +
      boxes + '</svg>';
  }

  var DIAGRAMS = {
    'hub-l1': function () {
      return hubDiagram({
        center: 'TD & MN BẮC BỘ', sub: 'Vùng rộng nhất, giàu tài nguyên',
        items: [
          ['Thủy điện', 'Sơn La, Hòa Bình, Lai Châu'],
          ['Khoáng sản', 'Than, apatit, sắt, kẽm'],
          ['Nông – lâm nghiệp', 'Chè, hồi, quế, rừng'],
          ['Du lịch', 'Sa Pa, Hạ Long, Mã Pí Lèng']
        ]
      });
    },
    'hub-l2': function () {
      return hubDiagram({
        center: 'ĐÔNG NAM BỘ', sub: 'Đầu tàu kinh tế phía Nam',
        items: [
          ['Công nghiệp', 'Dệt may, điện tử, cơ khí'],
          ['Cảng – logistics', 'Cái Mép – Thị Vải'],
          ['Dịch vụ – tài chính', 'Ngân hàng, thương mại'],
          ['Nông nghiệp công nghệ cao', 'Cao su, điều, cây ăn quả']
        ]
      });
    },
    'hub-l5': function () {
      return hubDiagram({
        center: 'ĐỒNG BẰNG SÔNG HỒNG', sub: 'Trọng điểm phía Bắc',
        items: [
          ['Công nghiệp', 'Hà Nội, Hải Phòng, Bắc Ninh'],
          ['Dịch vụ', 'Thương mại, du lịch, tài chính'],
          ['Nông nghiệp thâm canh', 'Lúa, rau màu, chăn nuôi'],
          ['Làng nghề – văn hóa', 'Gốm, dệt, di sản']
        ]
      });
    },
    'hub-l8': function () {
      return hubDiagram({
        center: 'TÂY NGUYÊN', sub: 'Cao nguyên bazan xếp tầng',
        items: [
          ['Cây công nghiệp', 'Cà phê, hồ tiêu, cao su'],
          ['Thủy điện', 'Yaly, Sê San, Đồng Nai'],
          ['Chế biến nông sản', 'Cà phê, tiêu, điều'],
          ['Du lịch sinh thái', 'Đà Lạt, thác nước, hồ']
        ]
      });
    },
    'cat-btb': function () {
      return '<svg viewBox="0 0 640 300" role="img">' +
        '<path d="M0,250 L0,90 L55,45 L110,95 L160,120 L205,150 L205,250 Z" fill="#CBDCD2" stroke="#8FAE9F" stroke-width="1.2"/>' +
        '<path d="M205,250 L205,160 L255,130 L310,158 L340,190 L340,250 Z" fill="#DCE9D6" stroke="#9BB98D" stroke-width="1.2"/>' +
        '<path d="M340,250 L340,195 L470,195 L480,250 Z" fill="#F0E7D3" stroke="#C9B98F" stroke-width="1.2"/>' +
        '<path d="M480,250 L480,195 L640,195 L640,250 Z" fill="#CFE7F5" stroke="#8FBED6" stroke-width="1.2"/>' +
        '<line x1="0" y1="250" x2="640" y2="250" stroke="#8A9A93" stroke-width="1.2"/>' +
        '<path d="M505,222 q12,-7 24,0 M545,232 q12,-7 24,0 M585,222 q12,-7 24,0" stroke="#8FBED6" stroke-width="1.5" fill="none"/>' +
        '<path d="M20,78 C120,70 220,110 292,148" stroke="#C97B4A" stroke-width="1.6" stroke-dasharray="6 4" fill="none"/>' +
        '<path d="M292,148 L280,144 L285,155 Z" fill="#C97B4A"/>' +
        '<text x="103" y="36" text-anchor="middle" font-size="12" font-weight="600" fill="#0B3B2E">Dãy Trường Sơn</text>' +
        '<text x="103" y="51" text-anchor="middle" font-size="10" fill="#5B6B66">núi ăn sát biển</text>' +
        '<text x="272" y="124" text-anchor="middle" font-size="12" font-weight="600" fill="#0B3B2E">Gò đồi</text>' +
        '<text x="415" y="182" text-anchor="middle" font-size="10.5" fill="#0B3B2E">Đồng bằng duyên hải hẹp</text>' +
        '<text x="570" y="216" text-anchor="middle" font-size="12" font-weight="600" fill="#0B3B2E">Biển Đông</text>' +
        '<text x="176" y="96" text-anchor="middle" font-size="10.5" fill="#B5653A">Gió Lào (phơn) khô nóng</text>' +
        '</svg>';
    },
    'cao-nguyen-tang': function () {
      function step(x, y, w, label) {
        return '<rect x="' + x + '" y="' + (y + 8) + '" width="' + w + '" height="' + (250 - y - 8) + '" fill="#F0E7D3" stroke="#C9B98F" stroke-width="1"/>' +
          '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="8" fill="#9C6B4F"/>' +
          '<text x="' + (x + w / 2) + '" y="272" text-anchor="middle" font-size="10.5" fill="#0B3B2E">' + label + '</text>';
      }
      return '<svg viewBox="0 0 640 300" role="img">' +
        '<line x1="0" y1="250" x2="640" y2="250" stroke="#8A9A93" stroke-width="1.2"/>' +
        step(20, 204, 150, 'Kon Tum · 500 m') + step(180, 174, 150, 'Pleiku · 800 m') +
        step(340, 204, 130, 'Buôn Ma Thuột · 500 m') + step(480, 86, 140, 'Đà Lạt · 1.500 m') +
        '<path d="M40,190 C160,120 360,90 570,52" stroke="#7B5A45" stroke-width="1.5" stroke-dasharray="6 4" fill="none"/>' +
        '<path d="M570,52 L556,52 L562,64 Z" fill="#7B5A45"/>' +
        '<text x="300" y="52" text-anchor="middle" font-size="11.5" font-weight="600" fill="#7B5A45">Cao nguyên xếp tầng</text>' +
        '<text x="188" y="150" font-size="10.5" fill="#7B5A45">đất bazan</text>' +
        '<line x1="238" y1="155" x2="252" y2="172" stroke="#7B5A45" stroke-width="1"/>' +
        '</svg>';
    },
    'vung-bien': function () {
      return '<svg viewBox="0 0 640 340" role="img">' +
        '<rect x="0" y="80" width="30" height="170" fill="#F0E7D3" stroke="#C9B98F" stroke-width="1"/>' +
        '<rect x="30" y="80" width="610" height="170" fill="#DCEFF9"/>' +
        '<line x1="90" y1="60" x2="90" y2="250" stroke="#33708C" stroke-width="1.2" stroke-dasharray="5 4"/>' +
        '<line x1="190" y1="80" x2="190" y2="250" stroke="#8FBED6" stroke-width="1"/>' +
        '<line x1="290" y1="80" x2="290" y2="250" stroke="#8FBED6" stroke-width="1"/>' +
        '<line x1="590" y1="80" x2="590" y2="250" stroke="#8FBED6" stroke-width="1"/>' +
        '<line x1="90" y1="50" x2="190" y2="50" stroke="#0FA37F" stroke-width="1.4"/>' +
        '<line x1="190" y1="50" x2="290" y2="50" stroke="#0FA37F" stroke-width="1.4"/>' +
        '<line x1="290" y1="50" x2="590" y2="50" stroke="#0FA37F" stroke-width="1.4"/>' +
        '<path d="M90,50 l7,-4 v8 Z M190,50 l-7,-4 v8 Z" fill="#0FA37F"/>' +
        '<path d="M290,50 l7,-4 v8 Z M590,50 l-7,-4 v8 Z" fill="#0FA37F"/>' +
        '<text x="140" y="40" text-anchor="middle" font-size="10.5" fill="#0FA37F">12 hải lí</text>' +
        '<text x="240" y="40" text-anchor="middle" font-size="10.5" fill="#0FA37F">12 hải lí</text>' +
        '<text x="440" y="40" text-anchor="middle" font-size="10.5" fill="#0FA37F">200 hải lí</text>' +
        '<text x="45" y="97" text-anchor="middle" font-size="10" font-weight="600" fill="#0B3B2E">Đất liền</text>' +
        '<text x="95" y="112" font-size="9.5" fill="#33708C">đường cơ sở</text>' +
        '<line x1="60" y1="250" x2="60" y2="264" stroke="#8A9A93" stroke-width="1"/>' +
        '<line x1="140" y1="250" x2="140" y2="264" stroke="#8A9A93" stroke-width="1"/>' +
        '<line x1="240" y1="250" x2="240" y2="278" stroke="#8A9A93" stroke-width="1"/>' +
        '<line x1="440" y1="250" x2="440" y2="278" stroke="#8A9A93" stroke-width="1"/>' +
        '<line x1="604" y1="250" x2="604" y2="264" stroke="#8A9A93" stroke-width="1"/>' +
        '<text x="60" y="278" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0B3B2E">Nội thủy</text>' +
        '<text x="140" y="278" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0B3B2E">Lãnh hải</text>' +
        '<text x="240" y="292" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0B3B2E">Tiếp giáp lãnh hải</text>' +
        '<text x="440" y="292" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0B3B2E">Vùng đặc quyền kinh tế</text>' +
        '<text x="604" y="278" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0B3B2E">Biển cả</text>' +
        '<text x="320" y="318" text-anchor="middle" font-size="10.5" fill="#5B6B66">Thềm lục địa nằm dưới vùng đặc quyền kinh tế, chứa dầu khí và khoáng sản</text>' +
        '</svg>';
    },
    'song-cuu-long': function () {
      return '<svg viewBox="0 0 640 320" role="img">' +
        '<rect x="0" y="262" width="640" height="58" fill="#DCEFF9"/>' +
        '<path d="M500,280 q12,-7 24,0 M545,296 q12,-7 24,0 M580,280 q12,-7 24,0 M60,282 q12,-7 24,0 M95,298 q12,-7 24,0" stroke="#8FBED6" stroke-width="1.5" fill="none"/>' +
        '<path d="M320,8 L320,64" stroke="#8FBED6" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M320,64 C275,110 250,150 232,198" stroke="#8FBED6" stroke-width="10" fill="none" stroke-linecap="round"/>' +
        '<path d="M320,64 C368,110 392,150 408,198" stroke="#8FBED6" stroke-width="10" fill="none" stroke-linecap="round"/>' +
        '<path d="M232,198 L112,262 M232,198 L150,262 M232,198 L190,262 M232,198 L232,262 M232,198 L272,262 M232,198 L312,262" stroke="#8FBED6" stroke-width="4" fill="none"/>' +
        '<path d="M408,198 L368,262 M408,198 L408,262 M408,198 L448,262" stroke="#8FBED6" stroke-width="4" fill="none"/>' +
        '<g fill="#33708C">' +
        '<circle cx="112" cy="262" r="3"/><circle cx="150" cy="262" r="3"/><circle cx="190" cy="262" r="3"/>' +
        '<circle cx="232" cy="262" r="3"/><circle cx="272" cy="262" r="3"/><circle cx="312" cy="262" r="3"/>' +
        '<circle cx="368" cy="262" r="3"/><circle cx="408" cy="262" r="3"/><circle cx="448" cy="262" r="3"/></g>' +
        '<text x="334" y="26" font-size="11.5" font-weight="600" fill="#33708C">Sông Mê Công từ thượng nguồn</text>' +
        '<text x="150" y="150" text-anchor="middle" font-size="12" font-weight="600" fill="#0B3B2E">Sông Tiền</text>' +
        '<text x="150" y="166" text-anchor="middle" font-size="10" fill="#5B6B66">6 cửa sông</text>' +
        '<text x="470" y="150" text-anchor="middle" font-size="12" font-weight="600" fill="#0B3B2E">Sông Hậu</text>' +
        '<text x="470" y="166" text-anchor="middle" font-size="10" fill="#5B6B66">3 cửa sông</text>' +
        '<text x="320" y="306" text-anchor="middle" font-size="11.5" font-weight="600" fill="#33708C">Biển Đông – 9 cửa sông</text>' +
        '</svg>';
    },
    'chuoi-cang': function () {
      var nodes = [
        { x: 90, name: 'Đà Nẵng', sub: 'cửa ngõ miền Trung', top: 72 },
        { x: 210, name: 'Dung Quất', sub: 'lọc hóa dầu', top: 46 },
        { x: 330, name: 'Quy Nhơn', sub: 'cảng – thủy sản', top: 72 },
        { x: 450, name: 'Nha Trang', sub: 'du lịch biển', top: 46 },
        { x: 560, name: 'Phan Thiết', sub: 'du lịch, thanh long', top: 72 }
      ];
      var marks = '', dots = '';
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        marks += '<line x1="' + n.x + '" y1="' + (n.top + 10) + '" x2="' + n.x + '" y2="110" stroke="#B7A98C" stroke-width="1"/>' +
          '<text x="' + n.x + '" y="' + n.top + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B3B2E">' + n.name + '</text>' +
          '<text x="' + n.x + '" y="' + (i % 2 ? 148 : 168) + '" text-anchor="middle" font-size="10" fill="#33708C">' + n.sub + '</text>';
        dots += '<circle cx="' + n.x + '" cy="110" r="5" fill="#0FA37F" stroke="#FFFFFF" stroke-width="2"/>';
      }
      return '<svg viewBox="0 0 640 260" role="img">' +
        '<rect x="0" y="0" width="640" height="110" fill="#F0EAD9"/>' +
        '<rect x="0" y="110" width="640" height="150" fill="#DCEFF9"/>' +
        '<path d="M0,110 Q80,100 160,110 T320,110 T480,110 T640,110" stroke="#C9B98F" stroke-width="1.2" fill="none"/>' +
        marks + dots +
        '</svg>';
    }
  };

  function diagramFigure(key, caption) {
    var build = DIAGRAMS[key];
    if (!build) return '';
    return '<figure class="lesson-figure lesson-diagram">' + build() +
      '<figcaption>' +
      (caption ? '<span class="lesson-figure__caption">' + esc(caption) + '</span> ' : '') +
      '<span class="lesson-figure__credit">Sơ đồ: GeoAtlas</span>' +
      '</figcaption></figure>';
  }

  function lessonHTML(text) {
    var lines = String(text === null || text === undefined ? '' : text).split('\n');
    var html = '';
    var items = [];
    var paragraph = [];
    var tableRows = [];
    var noteLines = [];
    var inList = false;
    function inline(value) {
      return esc(value).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    }
    function flushParagraph() {
      if (!paragraph.length) return;
      html += '<p>' + inline(paragraph.join(' ')) + '</p>';
      paragraph = [];
    }
    function closeList() {
      if (!inList) return;
      html += '<ul>' + items.join('') + '</ul>';
      items = [];
      inList = false;
    }
    function flushTable() {
      if (!tableRows.length) return;
      var rows = tableRows.map(function (row) {
        return row.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (cell) {
          return inline(cell.trim());
        });
      });
      var head = rows[0].map(function (cell) { return '<th>' + cell + '</th>'; }).join('');
      var body = rows.slice(1).map(function (row) {
        return '<tr>' + row.map(function (cell) { return '<td>' + cell + '</td>'; }).join('') + '</tr>';
      }).join('');
      html += '<div class="table-wrap"><table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
      tableRows = [];
    }
    function flushNote() {
      if (!noteLines.length) return;
      html += '<aside class="lesson-note"><p>' + inline(noteLines.join(' ')) + '</p></aside>';
      noteLines = [];
    }
    function flushAll() {
      flushParagraph();
      closeList();
      flushTable();
      flushNote();
    }
    lines.forEach(function (raw) {
      var line = raw.trim();
      if (!line) {
        flushAll();
        return;
      }
      if (line.indexOf('::soDo ') === 0) {
        flushParagraph();
        closeList();
        flushTable();
        flushNote();
        var doParts = line.slice(7).split('|');
        html += diagramFigure(doParts[0].trim(), (doParts[1] || '').trim());
        return;
      }
      if (line.indexOf('::hinhdoi ') === 0) {
        flushParagraph();
        closeList();
        flushTable();
        flushNote();
        var pairParts = line.slice(10).split('|');
        html += '<div class="lesson-figure-pair">' +
          imageFigure((pairParts[0] || '').trim(), (pairParts[1] || '').trim()) +
          imageFigure((pairParts[2] || '').trim(), (pairParts[3] || '').trim()) +
          '</div>';
        return;
      }
      if (line.indexOf('::hinh ') === 0) {
        flushParagraph();
        closeList();
        flushTable();
        flushNote();
        var parts = line.slice(7).split('|');
        html += imageFigure(parts[0].trim(), (parts[1] || '').trim(), (parts[2] || '').trim());
        return;
      }
      if (line.charAt(0) === '|') {
        flushParagraph();
        closeList();
        flushNote();
        tableRows.push(line);
        return;
      }
      if (line.indexOf('> ') === 0) {
        flushParagraph();
        closeList();
        flushTable();
        noteLines.push(line.slice(2));
        return;
      }
      flushTable();
      flushNote();
      if (line.indexOf('### ') === 0) {
        flushParagraph();
        closeList();
        html += '<h4>' + inline(line.slice(4)) + '</h4>';
        return;
      }
      if (line.indexOf('## ') === 0) {
        flushParagraph();
        closeList();
        html += '<h3>' + inline(line.slice(3)) + '</h3>';
        return;
      }
      if (line.indexOf('- ') === 0) {
        flushParagraph();
        inList = true;
        items.push('<li>' + inline(line.slice(2)) + '</li>');
        return;
      }
      closeList();
      paragraph.push(line);
    });
    flushAll();
    return html;
  }

  function skeletonHTML(rows, cols) {
    var r = rows || 5, c = cols || 4, htmlStr = '<div class="skeleton" aria-hidden="true">';
    for (var i = 0; i < r; i++) {
      htmlStr += '<div class="skeleton-row">';
      for (var j = 0; j < c; j++) htmlStr += '<div class="skeleton-cell"></div>';
      htmlStr += '</div>';
    }
    return htmlStr + '</div>';
  }

  /* ---------- Toast ---------- */
  function toastRegion() {
    var region = qs('#toast-root');
    if (!region) {
      region = document.createElement('div');
      region.id = 'toast-root';
      region.className = 'toast-region';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    return region;
  }

  function toast(message, type) {
    var iconName = type === 'error' ? 'xCircle' : type === 'warning' ? 'alert' : type === 'info' ? 'info' : 'checkCircle';
    var item = document.createElement('div');
    item.className = 'toast toast--' + (type || 'success');
    item.innerHTML = icon(iconName, 18) + '<span>' + esc(message) + '</span>';
    toastRegion().appendChild(item);
    setTimeout(function () {
      item.style.opacity = '0';
      setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, 200);
    }, 4200);
  }

  /* ---------- Modal ---------- */
  var activeModal = null;

  function openModal(cfg) {
    cfg = cfg || {};
    if (activeModal) activeModal.close();
    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    var sizeClass = cfg.size === 'lg' ? ' modal--lg' : cfg.size === 'sm' ? ' modal--sm' : '';
    backdrop.innerHTML = '<div class="modal' + sizeClass + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal-head"><h2 id="modal-title">' + esc(cfg.title || '') + '</h2>' +
      '<button class="icon-btn" type="button" data-modal-close aria-label="Đóng">' + icon('x', 20) + '</button></div>' +
      '<div class="modal-body"></div>' +
      (cfg.footer === false ? '' : '<div class="modal-foot">' + (cfg.footer || '<button class="btn" type="button" data-modal-close>Đóng</button>') + '</div>') +
      '</div>';
    var modal = backdrop.querySelector('.modal');
    var body = backdrop.querySelector('.modal-body');
    if (cfg.body instanceof Node) body.appendChild(cfg.body);
    else body.innerHTML = cfg.body || '';
    document.body.appendChild(backdrop);
    document.body.style.overflow = 'hidden';

    var previousFocus = document.activeElement;
    var closed = false;

    function close() {
      if (closed) return;
      closed = true;
      backdrop.remove();
      document.body.style.overflow = '';
      if (activeModal && activeModal.el === backdrop) activeModal = null;
      if (previousFocus && previousFocus.focus) previousFocus.focus();
      if (typeof cfg.onClose === 'function') cfg.onClose();
    }

    function onKey(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var focusables = qsa('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', modal)
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop || e.target.closest('[data-modal-close]')) close();
    });
    document.addEventListener('keydown', onKey);
    var originalClose = close;
    close = function () {
      document.removeEventListener('keydown', onKey);
      originalClose();
    };
    var firstField = modal.querySelector('input, select, textarea, button:not([data-modal-close])');
    if (firstField) setTimeout(function () { firstField.focus(); }, 30);
    else modal.focus();

    activeModal = { el: backdrop, close: close };
    if (typeof cfg.onMount === 'function') cfg.onMount(modal, close);
    return { el: modal, close: close };
  }

  function confirmDialog(cfg) {
    cfg = cfg || {};
    return new Promise(function (resolve) {
      var settled = false;
      var result = false;
      var instance = openModal({
        title: cfg.title || 'Xác nhận',
        size: 'sm',
        body: '<p class="muted">' + esc(cfg.message || '') + '</p>',
        footer: '<button class="btn" type="button" data-cancel>Huỷ</button>' +
          '<button class="btn ' + (cfg.danger ? 'btn--danger' : 'btn--primary') + '" type="button" data-confirm>' + esc(cfg.confirmLabel || 'Xác nhận') + '</button>',
        onClose: function () { if (!settled) { settled = true; resolve(false); } },
        onMount: function (modal, close) {
          modal.querySelector('[data-cancel]').addEventListener('click', function () { settled = true; result = false; close(); resolve(false); });
          modal.querySelector('[data-confirm]').addEventListener('click', function () { settled = true; result = true; close(); resolve(true); });
          modal.querySelector('[data-modal-close]').addEventListener('click', function () { settled = true; result = false; close(); resolve(false); });
        }
      });
      instance.el.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { /* openModal đã xử lý */ }
      });
      void result;
    });
  }

  /* ---------- Trạng thái trang ---------- */
  function setLoading(el) { if (el) { el.setAttribute('aria-busy', 'true'); el.innerHTML = skeletonHTML(5, 4); } }
  function setError(el, message, onRetry) {
    if (!el) return;
    el.removeAttribute('aria-busy');
    el.innerHTML = errorHTML(message);
    var btn = el.querySelector('[data-retry]');
    if (btn && onRetry) btn.addEventListener('click', onRetry);
  }

  /* ---------- Biểu mẫu ---------- */
  function fieldError(input, message) {
    if (!input) return;
    input.setAttribute('aria-invalid', 'true');
    var field = input.closest('.field');
    if (!field) return;
    var err = field.querySelector('.field-error');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field-error';
      field.appendChild(err);
    }
    err.textContent = message;
    err.classList.add('is-visible');
  }

  function clearFieldError(input) {
    if (!input) return;
    input.removeAttribute('aria-invalid');
    var field = input.closest('.field');
    if (!field) return;
    var err = field.querySelector('.field-error');
    if (err) { err.textContent = ''; err.classList.remove('is-visible'); }
  }

  function setBusy(button, busy, busyLabel) {
    if (!button) return;
    if (busy) {
      button.dataset.label = button.innerHTML;
      button.disabled = true;
      button.innerHTML = '<span class="spinner" aria-hidden="true"></span> ' + esc(busyLabel || 'Đang xử lý…');
    } else {
      button.disabled = false;
      if (button.dataset.label) button.innerHTML = button.dataset.label;
    }
  }

  /* ---------- Bảng dữ liệu dùng chung ---------- */
  function createTable(opts) {
    var root = typeof opts.root === 'string' ? qs(opts.root) : opts.root;
    if (!root) return null;
    var searchEl = opts.search ? (typeof opts.search === 'string' ? qs(opts.search) : opts.search) : null;
    var countEl = opts.count ? (typeof opts.count === 'string' ? qs(opts.count) : opts.count) : null;
    var pagerEl = opts.pager ? (typeof opts.pager === 'string' ? qs(opts.pager) : opts.pager) : null;
    var filters = (opts.filters || []).map(function (f) {
      return { el: typeof f.el === 'string' ? qs(f.el) : f.el, key: f.key, map: f.map };
    }).filter(function (f) { return f.el; });
    var columns = opts.columns || [];
    var state = { page: 1, sort: opts.sort || 'id', dir: opts.dir === 'desc' ? 'desc' : 'asc', search: '', items: [], total: 0, pages: 1 };
    var tableEl = document.createElement('div');
    tableEl.className = 'table-region';
    root.innerHTML = '';
    root.appendChild(tableEl);
    var token = 0;

    function currentWhere() {
      var where = typeof opts.where === 'function' ? Object.assign({}, opts.where()) : Object.assign({}, opts.where || {});
      filters.forEach(function (f) {
        if (!f.el) return;
        var value = f.el.value;
        if (value === '' || value === null || value === undefined) return;
        if (f.map && typeof f.map === 'function') {
          var mapped = f.map(value);
          Object.assign(where, mapped || {});
        } else {
          where[f.key] = value;
        }
      });
      return where;
    }

    function hasFilter() {
      return !!state.search || filters.some(function (f) { return f.el && f.el.value !== ''; });
    }

    function renderLoading() {
      root.setAttribute('aria-busy', 'true');
      tableEl.innerHTML = skeletonHTML(5, Math.max(3, columns.length - 1));
      if (countEl) countEl.textContent = 'Đang tải…';
      if (pagerEl) pagerEl.innerHTML = '';
    }

    function renderTable() {
      var head = '<tr>' + columns.map(function (col) {
        var sortable = col.sortable !== false && col.key !== 'actions';
        var ariaSort = sortable && state.sort === col.key ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none';
        var ind = sortable && state.sort === col.key ? '<span class="sort-ind">' + (state.dir === 'asc' ? '↑' : '↓') + '</span>' : '';
        return '<th scope="col"' + (sortable ? ' data-sort="' + esc(col.key) + '" aria-sort="' + ariaSort + '"' : '') + '>' + esc(col.label) + ind + '</th>';
      }).join('') + '</tr>';
      var body = state.items.map(function (row) {
        return '<tr data-id="' + esc(row.id) + '">' + columns.map(function (col) {
          var content = typeof col.render === 'function' ? col.render(row) : esc(row[col.key] === null || row[col.key] === undefined ? '—' : row[col.key]);
          return '<td data-label="' + esc(col.label) + '"' + (col.class ? ' class="' + col.class + '"' : '') + '>' + content + '</td>';
        }).join('') + '</tr>';
      }).join('');
      tableEl.innerHTML = '<div class="table-wrap"><table class="data-table">' +
        '<caption class="sr-only">' + esc(opts.caption || 'Bảng dữ liệu') + '</caption>' +
        '<thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
      root.removeAttribute('aria-busy');
    }

    function renderEmptyState() {
      root.removeAttribute('aria-busy');
      var cfg;
      if (hasFilter()) {
        cfg = { icon: 'filter', title: 'Không khớp bộ lọc', text: 'Thử từ khoá khác hoặc xoá bộ lọc để xem toàn bộ dữ liệu.', actionLabel: 'Xoá bộ lọc', actionAttr: 'data-clear-filters' };
      } else {
        cfg = opts.empty || { icon: 'file', title: 'Chưa có dữ liệu', text: 'Dữ liệu sẽ xuất hiện tại đây khi được tạo.' };
        if (cfg.actionLabel) cfg.actionAttr = 'data-empty-action';
      }
      tableEl.innerHTML = emptyHTML(cfg);
    }

    function renderErrorState(message) {
      root.removeAttribute('aria-busy');
      tableEl.innerHTML = errorHTML(message);
      var retry = tableEl.querySelector('[data-retry]');
      if (retry) retry.addEventListener('click', function () { load(); });
    }

    function updateCount() {
      if (countEl) countEl.textContent = num(state.total) + ' kết quả';
    }

    function renderPager() {
      if (!pagerEl) return;
      if (state.total === 0) { pagerEl.innerHTML = ''; return; }
      var start = (state.page - 1) * (opts.perPage || 8) + 1;
      var end = Math.min(state.page * (opts.perPage || 8), state.total);
      var nums = [];
      var from = Math.max(1, state.page - 2), to = Math.min(state.pages, from + 4);
      from = Math.max(1, to - 4);
      for (var p = from; p <= to; p++) nums.push(p);
      pagerEl.innerHTML = '<div class="pager-info">Hiển thị ' + num(start) + '–' + num(end) + ' trong ' + num(state.total) + '</div>' +
        '<div class="pager-btns">' +
        '<button class="page-btn" type="button" data-page="' + (state.page - 1) + '" ' + (state.page <= 1 ? 'disabled' : '') + ' aria-label="Trang trước">' + icon('chevronLeft', 16) + '</button>' +
        nums.map(function (n) {
          return '<button class="page-btn" type="button" data-page="' + n + '"' + (n === state.page ? ' aria-current="page"' : '') + '>' + n + '</button>';
        }).join('') +
        '<button class="page-btn" type="button" data-page="' + (state.page + 1) + '" ' + (state.page >= state.pages ? 'disabled' : '') + ' aria-label="Trang sau">' + icon('chevronRight', 16) + '</button>' +
        '</div>';
    }

    function load() {
      var myToken = ++token;
      renderLoading();
      GeoAPI.list(opts.entity, {
        search: state.search,
        searchIn: opts.searchIn,
        where: currentWhere(),
        sort: state.sort,
        dir: state.dir,
        page: state.page,
        perPage: opts.perPage || 8,
        includeArchived: opts.includeArchived === true
      }).then(function (res) {
        if (myToken !== token) return;
        state.items = res.items;
        state.total = res.total;
        state.pages = res.pages;
        state.page = res.page;
        if (state.total === 0) {
          renderEmptyState();
          if (pagerEl) pagerEl.innerHTML = '';
        } else {
          renderTable();
          renderPager();
        }
        updateCount();
        if (typeof opts.onLoad === 'function') opts.onLoad(res);
      }).catch(function (err) {
        if (myToken !== token) return;
        renderErrorState(err.message);
        if (countEl) countEl.textContent = '—';
        if (pagerEl) pagerEl.innerHTML = '';
      });
    }

    if (searchEl) {
      searchEl.addEventListener('input', debounce(function () {
        state.search = searchEl.value.trim();
        state.page = 1;
        load();
      }, 300));
      if (opts.initialSearch) { searchEl.value = opts.initialSearch; state.search = opts.initialSearch; }
    }
    filters.forEach(function (f) {
      f.el.addEventListener('change', function () { state.page = 1; load(); });
      if (opts.initialFilters && opts.initialFilters[f.key]) {
        f.el.value = opts.initialFilters[f.key];
      }
    });

    tableEl.addEventListener('click', function (e) {
      var th = e.target.closest('th[data-sort]');
      if (th) {
        var key = th.getAttribute('data-sort');
        if (state.sort === key) state.dir = state.dir === 'asc' ? 'desc' : 'asc';
        else { state.sort = key; state.dir = 'asc'; }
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
      if (e.target.closest('[data-clear-filters]')) {
        if (searchEl) searchEl.value = '';
        filters.forEach(function (f) { f.el.value = ''; });
        state.search = '';
        state.page = 1;
        load();
        return;
      }
      var emptyBtn = e.target.closest('[data-empty-action]');
      if (emptyBtn && opts.empty && typeof opts.empty.onAction === 'function') {
        opts.empty.onAction();
        return;
      }
      var actionBtn = e.target.closest('[data-action]');
      if (actionBtn && typeof opts.onAction === 'function') {
        var tr = actionBtn.closest('tr');
        var row = state.items.filter(function (item) { return item.id === (tr && tr.getAttribute('data-id')); })[0];
        opts.onAction(actionBtn.getAttribute('data-action'), row, actionBtn);
      }
    });

    var controller = {
      reload: load,
      getState: function () { return state; },
      getItems: function () { return state.items.slice(); },
      showEmpty: function (custom) {
        root.removeAttribute('aria-busy');
        tableEl.innerHTML = emptyHTML(custom || opts.empty || { icon: 'file', title: 'Chưa có dữ liệu', text: 'Dữ liệu đang trống.' });
        if (countEl) countEl.textContent = '0 kết quả';
        if (pagerEl) pagerEl.innerHTML = '';
      },
      showError: function (message) {
        root.removeAttribute('aria-busy');
        tableEl.innerHTML = errorHTML(message);
        var retry = tableEl.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', function () { load(); });
        if (countEl) countEl.textContent = '—';
        if (pagerEl) pagerEl.innerHTML = '';
      }
    };
    load();
    return controller;
  }

  /* ---------- Theme ---------- */
  function applyThemeButtons() {
    var dark = html.getAttribute('data-theme') === 'dark';
    qsa('[data-theme-toggle]').forEach(function (btn) {
      btn.innerHTML = dark ? icon('sun', 20) : icon('moon', 20);
      btn.setAttribute('aria-label', dark ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối');
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.title = dark ? 'Giao diện sáng' : 'Giao diện tối';
    });
  }

  function toggleTheme() {
    var dark = html.getAttribute('data-theme') === 'dark';
    if (dark) html.removeAttribute('data-theme');
    else html.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('geoatlas.theme', dark ? 'light' : 'dark'); } catch (err) { /* bỏ qua */ }
    applyThemeButtons();
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-theme-toggle]')) { e.preventDefault(); toggleTheme(); }
  });

  /* ---------- Shell ---------- */
  function brandHTML() {
    return '<span class="brand-mark">' + icon('globe', 20) + '</span>' +
      '<span><span class="brand-name">GeoAtlas</span><br><span class="brand-sub">Địa lý THPT</span></span>';
  }

  function buildSidebar(role, session) {
    var nav = NAV[role] || NAV.student;
    var pageKey = html.getAttribute('data-page');
    var currentHref = nav.groups[0].items[0].href;
    var aside = document.createElement('aside');
    aside.className = 'sidebar';
    aside.id = 'sidebar';
    aside.setAttribute('aria-label', 'Điều hướng chính');

    var navHTML = nav.groups.map(function (group) {
      return '<p class="nav-label">' + esc(group.label) + '</p>' + group.items.map(function (item) {
        return '<a class="nav-link" href="' + item.href + '"' + (pageKey === item.key ? ' aria-current="page"' : '') + '>' +
          icon(item.icon, 18) + '<span>' + esc(item.label) + '</span></a>';
      }).join('');
    }).join('');

    navHTML += '<p class="nav-label">Tài khoản</p>' + PERSONAL_NAV.map(function (item) {
      var badge = item.key === 'notifications' ? '<span class="nav-badge" data-unread-badge hidden></span>' : '';
      return '<a class="nav-link" href="' + item.href + '"' + (pageKey === item.key ? ' aria-current="page"' : '') + '>' +
        icon(item.icon, 18) + '<span>' + esc(item.label) + '</span>' + badge + '</a>';
    }).join('');

    var foot = '';
    if (session) {
      foot = '<a class="user-mini" href="profile.html"><span class="avatar">' + esc(initials(session.name)) + '</span>' +
        '<span><span class="user-mini-name">' + esc(session.name) + '</span><br><span class="user-mini-role">' + esc(roleLabel(session.role)) + '</span></span></a>';
    } else {
      foot = '<div class="sidebar-auth"><a class="btn btn--primary btn--sm" href="login.html">Đăng nhập</a>' +
        '<a class="btn btn--sm" href="register.html">Tạo tài khoản</a></div>';
    }

    aside.innerHTML = '<a class="sidebar-brand" href="' + currentHref + '">' + brandHTML() + '</a>' +
      '<div class="sidebar-scroll">' + navHTML + '</div>' +
      '<div class="sidebar-foot">' + foot + '</div>';
    return aside;
  }

  function buildTopbar(role, session) {
    var header = document.createElement('header');
    header.className = 'topbar';
    var guest = !session;
    var right = '<button class="icon-btn" type="button" data-theme-toggle aria-label="Chuyển giao diện tối"></button>';
    if (session) {
      right += '<a class="icon-btn" href="notifications.html" aria-label="Thông báo">' + icon('bell', 20) +
        '<span class="dot-badge" data-unread-badge hidden></span></a>' +
        '<div class="dropdown"><button class="avatar-btn" type="button" id="avatar-menu-btn" aria-haspopup="true" aria-expanded="false" aria-label="Mở menu tài khoản">' +
        '<span class="avatar">' + esc(initials(session.name)) + '</span><span class="avatar-caret">' + icon('chevronDown', 16) + '</span></button>' +
        '<div class="menu" id="avatar-menu" role="menu">' +
        '<div class="menu-head"><div class="menu-name">' + esc(session.name) + '</div><div class="menu-mail">' + esc(session.email) + '</div></div>' +
        '<a class="menu-item" role="menuitem" href="profile.html">' + icon('user', 18) + 'Hồ sơ cá nhân</a>' +
        '<a class="menu-item" role="menuitem" href="settings.html">' + icon('settings', 18) + 'Cài đặt</a>' +
        '<div class="menu-sep"></div>' +
        '<a class="menu-item" role="menuitem" href="' + (NAV[role] ? NAV[role].groups[0].items[0].href : 'index.html') + '">' + icon('grid', 18) + 'Bảng điều khiển</a>' +
        '<button class="menu-item" type="button" role="menuitem" data-logout>' + icon('logout', 18) + 'Đăng xuất</button>' +
        '</div></div>';
    } else {
      right += '<a class="btn btn--primary btn--sm" href="login.html">Đăng nhập</a>';
    }
    header.innerHTML = '<button class="icon-btn menu-toggle" type="button" id="btn-menu" aria-label="Mở menu điều hướng" aria-controls="sidebar" aria-expanded="false">' + icon('menu', 20) + '</button>' +
      '<form class="topbar-search" role="search" id="global-search">' + icon('search', 18) +
      '<input type="search" name="q" placeholder="Tìm vùng, địa danh, bài học…" aria-label="Tìm kiếm toàn cục">' +
      '</form>' +
      '<div class="topbar-actions">' + right + '</div>';
    return header;
  }

  function buildPublicTopbar(session) {
    var pageKey = html.getAttribute('data-page');
    var actions = '<button class="icon-btn" type="button" data-theme-toggle aria-label="Chuyển giao diện tối"></button>';
    if (session) {
      var homeHref = NAV[session.role] ? NAV[session.role].groups[0].items[0].href : 'index.html';
      actions += '<a class="btn btn--secondary btn--sm" href="' + homeHref + '">Về bảng điều khiển</a>';
    } else {
      actions += '<a class="btn btn--ghost btn--sm" href="login.html">Đăng nhập</a><a class="btn btn--primary btn--sm" href="register.html">Bắt đầu</a>';
    }
    var header = document.createElement('header');
    header.className = 'public-header';
    header.innerHTML = '<a class="public-brand" href="index.html">' + icon('globe', 22) + 'GeoAtlas</a>' +
      '<nav class="public-nav" aria-label="Điều hướng công khai">' +
      '<a href="index.html"' + (pageKey === 'index' ? ' aria-current="page"' : '') + '>Trang chủ</a>' +
      '<a href="visitor-preview.html"' + (pageKey === 'visitor-preview' ? ' aria-current="page"' : '') + '>Xem bản đồ</a>' +
      '<a href="login.html">Đăng nhập</a>' +
      '</nav>' +
      '<div class="public-actions">' + actions + '</div>';
    return header;
  }

  function guardRole() {
    var required = html.getAttribute('data-required-role');
    var session = GeoAPI.session();
    if (required === 'any' && !session) {
      location.replace('login.html');
      return false;
    }
    if (required && required !== 'any' && session && session.role !== required && session.role !== 'admin') {
      location.replace('403.html?need=' + encodeURIComponent(required));
      return false;
    }
    return true;
  }

  function showUnread() {
    GeoAPI.list('notifications', { where: { read: false }, perPage: 1 }).then(function (res) {
      var total = res.total;
      qsa('[data-unread-badge]').forEach(function (badge) {
        badge.textContent = total > 0 ? (total > 99 ? '99+' : String(total)) : '';
        badge.hidden = total === 0;
      });
    }).catch(function () { /* bỏ qua */ });
  }

  function wireShell() {
    var menuBtn = qs('#btn-menu');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var open = document.body.classList.toggle('sidebar-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    var overlay = qs('.sidebar-overlay');
    if (overlay) overlay.addEventListener('click', function () {
      document.body.classList.remove('sidebar-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    });

    var avatarBtn = qs('#avatar-menu-btn');
    var menu = qs('#avatar-menu');
    if (avatarBtn && menu) {
      avatarBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = menu.classList.toggle('is-open');
        avatarBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest('.dropdown')) {
          menu.classList.remove('is-open');
          avatarBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          menu.classList.remove('is-open');
          avatarBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    var logout = qs('[data-logout]');
    if (logout) logout.addEventListener('click', function () {
      GeoAPI.logout();
      location.href = 'index.html';
    });

    var searchForm = qs('#global-search');
    if (searchForm) searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = searchForm.querySelector('input').value.trim();
      if (!value) return;
      var session = GeoAPI.session();
      var role = session ? session.role : (html.getAttribute('data-required-role') || 'student');
      var target = 'student-map.html';
      if (role === 'teacher') target = 'teacher-region-manage.html';
      else if (role === 'admin') target = 'admin-user-management.html';
      else if (!session) target = 'index.html';
      location.href = target + '?q=' + encodeURIComponent(value);
    });

    if (menu) {
      menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          menu.classList.remove('is-open');
          if (avatarBtn) avatarBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function buildApp(main, requiredRole) {
    var session = GeoAPI.session();
    var role = session ? session.role : (requiredRole && requiredRole !== 'any' ? requiredRole : 'student');
    html.setAttribute('data-role', role);
    var skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#page';
    skip.textContent = 'Bỏ qua điều hướng';
    document.body.insertBefore(skip, document.body.firstChild);

    var shell = document.createElement('div');
    shell.className = 'app-shell';
    var appBody = document.createElement('div');
    appBody.className = 'app-body';
    var sidebar = buildSidebar(role, session);
    var topbar = buildTopbar(role, session);

    main.id = 'page';
    main.classList.add('page-content');
    main.setAttribute('tabindex', '-1');

    document.body.insertBefore(shell, main);
    shell.appendChild(sidebar);
    shell.appendChild(appBody);
    appBody.appendChild(topbar);
    appBody.appendChild(main);

    var overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    if (!session) {
      var banner = document.createElement('div');
      banner.className = 'preview-banner';
      banner.innerHTML = icon('info', 18) + '<span>Chế độ xem thử cho khách. Đăng nhập để lưu tiến độ và kết quả.</span><a class="btn btn--sm btn--secondary" href="login.html">Đăng nhập</a>';
      main.insertBefore(banner, main.firstChild);
    }
    wireShell();
  }

  function buildPublic(main) {
    var session = GeoAPI.session();
    var shell = document.createElement('div');
    shell.className = 'public-shell';
    var header = buildPublicTopbar(session);
    main.id = 'page';
    main.classList.add('public-main');
    document.body.appendChild(shell);
    shell.appendChild(header);
    shell.appendChild(main);
  }

  function buildPlain(main) {
    var session = GeoAPI.session();
    var skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#page';
    skip.textContent = 'Bỏ qua điều hướng';
    document.body.insertBefore(skip, document.body.firstChild);

    var shell = document.createElement('div');
    shell.className = 'plain-shell';
    var header = document.createElement('header');
    header.className = 'plain-header';
    header.innerHTML = '<a class="public-brand" href="index.html">' + icon('globe', 22) + 'GeoAtlas</a>' +
      '<div class="flex">' + (session ? '<a class="btn btn--sm" href="' + (NAV[session.role] ? NAV[session.role].groups[0].items[0].href : 'index.html') + '">Về bảng điều khiển</a>' : '') +
      '<button class="icon-btn" type="button" data-theme-toggle aria-label="Chuyển giao diện tối"></button></div>';
    main.id = 'page';
    main.classList.add('plain-main');
    document.body.appendChild(shell);
    shell.appendChild(header);
    shell.appendChild(main);
  }

  function boot() {
    var layout = html.getAttribute('data-layout') || 'app';
    var main = document.querySelector('main');
    if (layout === 'app' && !guardRole()) return;
    if (!main) return;
    var title = html.getAttribute('data-title');
    if (title) document.title = title + ' · GeoAtlas';

    var region = document.createElement('div');
    region.id = 'toast-root';
    region.className = 'toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.appendChild(region);

    if (layout === 'public') buildPublic(main);
    else if (layout === 'plain') buildPlain(main);
    else buildApp(main, html.getAttribute('data-required-role'));
    if (layout !== 'app') {
      var current = GeoAPI.session();
      html.setAttribute('data-role', current ? current.role : 'guest');
    }

    applyThemeButtons();
    if (GeoAPI.session()) showUnread();
    document.dispatchEvent(new CustomEvent('geoatlas:shell-ready'));
  }

  function globalSearchTarget(q) {
    var session = GeoAPI.session();
    var role = session ? session.role : 'student';
    var target = role === 'admin' ? 'admin-user-management.html' : role === 'teacher' ? 'teacher-region-manage.html' : 'student-map.html';
    location.href = target + '?q=' + encodeURIComponent(q);
  }

  window.Geo = {
    icon: icon,
    icons: ICON_PATHS,
    esc: esc,
    num: num,
    date: date,
    dateTime: dateTime,
    initials: initials,
    debounce: debounce,
    qs: qs,
    qsa: qsa,
    roleLabel: roleLabel,
    roleBadge: roleBadge,
    statusBadge: statusBadge,
    emptyHTML: emptyHTML,
    errorHTML: errorHTML,
    skeletonHTML: skeletonHTML,
    lessonHTML: lessonHTML,
    imageFigure: imageFigure,
    diagramFigure: diagramFigure,
    setLoading: setLoading,
    setError: setError,
    toast: toast,
    openModal: openModal,
    confirm: confirmDialog,
    fieldError: fieldError,
    clearFieldError: clearFieldError,
    setBusy: setBusy,
    Table: createTable,
    applyThemeButtons: applyThemeButtons,
    toggleTheme: toggleTheme,
    showUnread: showUnread,
    globalSearchTarget: globalSearchTarget,
    NAV: NAV
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
