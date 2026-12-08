/* admin-dashboard.js — KPI, người dùng mới, bản đồ vùng, bài nộp và nhật ký hoạt động */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var statsEl = Geo.qs('#stats');
    if (!statsEl) return;
    var bodyEl = Geo.qs('#dash-body');
    var errEl = Geo.qs('#dash-error');
    var demoEl = Geo.qs('#demo-state');

    function kpi(label, value, note, icon, tone) {
      return '<div class="kpi"><div class="kpi-top"><span class="kpi-label">' + Geo.esc(label) + '</span>' +
        '<span class="kpi-icon' + (tone ? ' kpi-icon--' + tone : '') + '">' + Geo.icon(icon, 20) + '</span></div>' +
        '<div class="kpi-value">' + value + '</div><div class="kpi-note">' + Geo.esc(note) + '</div></div>';
    }

    function showDemoPanel(html) {
      demoEl.hidden = false;
      demoEl.innerHTML = html;
    }

    function renderStats(users, submissions, quizResults) {
      var active = users.filter(function (u) { return u.status === 'active'; });
      var students = users.filter(function (u) { return u.role === 'student' && u.status !== 'archived'; });
      statsEl.innerHTML =
        kpi('Tài khoản', Geo.num(users.length), active.length + ' đang hoạt động', 'users', 'neutral') +
        kpi('Học sinh', Geo.num(students.length), 'Trên 2 lớp 12A1 và 12A2', 'user', 'neutral') +
        kpi('Bài nộp', Geo.num(submissions.length), submissions.filter(function (s) { return s.status === 'submitted' || s.status === 'late'; }).length + ' chờ chấm', 'file', 'neutral') +
        kpi('Lượt quiz', Geo.num(quizResults.length), 'Lưu trong học kỳ hiện tại', 'quiz', 'neutral');
    }

    function renderNewUsers(users) {
      var el = Geo.qs('#new-users');
      var recent = users.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 5);
      if (!recent.length) {
        el.innerHTML = Geo.emptyHTML({ icon: 'users', title: 'Chưa có người dùng', text: 'Tài khoản mới sẽ xuất hiện tại đây.', actionLabel: 'Quản lý tài khoản', href: 'admin-user-management.html' });
        return;
      }
      el.innerHTML = '<div class="rank-list">' + recent.map(function (u) {
        return '<div class="rank-item">' +
          '<span class="avatar">' + Geo.esc(Geo.initials(u.name)) + '</span>' +
          '<div class="grow"><div class="cell-main">' + Geo.esc(u.name) + '</div>' +
          '<div class="cell-sub">' + Geo.esc(u.email) + ' · ' + Geo.date(u.createdAt) + '</div></div>' +
          Geo.roleBadge(u.role) + Geo.statusBadge(u.status) +
          '</div>';
      }).join('') + '</div>';
    }

    function renderMap(regions) {
      var el = Geo.qs('#admin-map');
      var count = Geo.qs('#region-count');
      var active = regions.filter(function (r) { return r.status === 'active'; });
      count.textContent = active.length + '/' + regions.length + ' đang hoạt động';
      el.innerHTML = window.GeoMapSVG.render({ labels: true, pins: false });
      var holds = active.filter(function (r) { return r.id !== 'r8'; }).length;
      var caption = document.createElement('p');
      caption.className = 'small muted mt-3';
      caption.textContent = holds + ' vùng đất liền đang hiển thị trên bản đồ lớp chuyên đề.';
      el.appendChild(caption);
    }

    function renderSubmissions(submissions, users, assignments) {
      var el = Geo.qs('#recent-submissions');
      Geo.qs('#submission-count').textContent = submissions.length + ' bài';
      var recent = submissions.slice().sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); }).slice(0, 5);
      if (!recent.length) {
        el.innerHTML = Geo.emptyHTML({ icon: 'file', title: 'Chưa có bài nộp', text: 'Bài nộp của học sinh sẽ hiện tại đây.' });
        return;
      }
      el.innerHTML = '<div class="activity-list">' + recent.map(function (s) {
        var student = users.filter(function (u) { return u.id === s.studentId; })[0];
        var asg = assignments.filter(function (a) { return a.id === s.assignmentId; })[0];
        var score = s.score === null || s.score === undefined ? '' : ' · ' + Geo.num(s.score, 1) + ' điểm';
        return '<div class="activity-item">' +
          '<span class="avatar">' + Geo.esc(Geo.initials(student ? student.name : 'HS')) + '</span>' +
          '<div class="grow"><div class="cell-main">' + Geo.esc(student ? student.name : 'Học sinh') + '</div>' +
          '<div class="cell-sub">' + Geo.esc(asg ? asg.title : 'Bài tập') + score + '</div>' +
          '<div class="cell-sub">' + Geo.dateTime(s.submittedAt) + '</div></div>' +
          Geo.statusBadge(s.status) + '</div>';
      }).join('') + '</div>';
    }

    function renderActivity(activity, users) {
      var el = Geo.qs('#activity-feed');
      var recent = activity.slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); }).slice(0, 6);
      if (!recent.length) {
        el.innerHTML = Geo.emptyHTML({ icon: 'clock', title: 'Chưa có hoạt động', text: 'Nhật ký thao tác sẽ hiện tại đây.' });
        return;
      }
      el.innerHTML = '<div class="activity-list">' + recent.map(function (a) {
        var actor = users.filter(function (u) { return u.id === a.actorId; })[0];
        return '<div class="activity-item">' +
          '<span class="avatar">' + Geo.esc(Geo.initials(actor ? actor.name : 'GA')) + '</span>' +
          '<div class="grow"><div class="cell-main">' + Geo.esc(actor ? actor.name : 'Hệ thống') + ' · ' + Geo.esc(a.action) + '</div>' +
          '<div class="cell-sub">' + Geo.esc(a.target) + '</div></div>' +
          '<span class="small muted">' + Geo.date(a.at) + '</span></div>';
      }).join('') + '</div>';
    }

    function renderAll(data) {
      renderStats(data.users, data.submissions, data.quizResults);
      renderNewUsers(data.users);
      renderMap(data.regions);
      renderSubmissions(data.submissions, data.users, data.assignments);
      renderActivity(data.activity, data.users);
    }

    function renderEmptyDemo() {
      errEl.hidden = true;
      bodyEl.hidden = false;
      demoEl.hidden = false;
      statsEl.innerHTML =
        kpi('Tài khoản', '0', 'Chế độ minh hoạ trạng thái trống', 'users', 'neutral') +
        kpi('Học sinh', '0', 'Chưa có dữ liệu', 'user', 'neutral') +
        kpi('Bài nộp', '0', 'Chưa có dữ liệu', 'file', 'neutral') +
        kpi('Lượt quiz', '0', 'Chưa có dữ liệu', 'quiz', 'neutral');
      Geo.qs('#new-users').innerHTML = Geo.emptyHTML({ icon: 'users', title: 'Chưa có người dùng', text: 'Tài khoản mới sẽ xuất hiện tại đây khi được tạo.', actionLabel: 'Quản lý tài khoản', href: 'admin-user-management.html' });
      Geo.qs('#admin-map').innerHTML = Geo.emptyHTML({ icon: 'map', title: 'Chưa có vùng dữ liệu', text: 'Bản đồ sẽ hiển thị khi có vùng được tạo.' });
      Geo.qs('#region-count').textContent = '0 vùng';
      Geo.qs('#recent-submissions').innerHTML = Geo.emptyHTML({ icon: 'file', title: 'Chưa có bài nộp', text: 'Bài nộp sẽ xuất hiện tại đây.' });
      Geo.qs('#submission-count').textContent = '0 bài';
      Geo.qs('#activity-feed').innerHTML = Geo.emptyHTML({ icon: 'clock', title: 'Chưa có hoạt động', text: 'Nhật ký thao tác sẽ hiện tại đây.' });
      showDemoPanel('<div class="alert alert--info">Đang hiển thị trạng thái <strong>Trống</strong>. Bấm “Dữ liệu mẫu” để quay lại dữ liệu thật.</div>');
    }

    function renderErrorDemo() {
      bodyEl.hidden = true;
      demoEl.hidden = true;
      errEl.hidden = false;
      statsEl.innerHTML = '';
      errEl.innerHTML = Geo.errorHTML('Không thể tải bảng điều khiển. Vui lòng kiểm tra kết nối và thử lại.');
      var retry = errEl.querySelector('[data-retry]');
      if (retry) retry.addEventListener('click', load);
    }

    function renderRealError(message) {
      bodyEl.hidden = true;
      demoEl.hidden = true;
      errEl.hidden = false;
      errEl.innerHTML = Geo.errorHTML(message);
      var retry = errEl.querySelector('[data-retry]');
      if (retry) retry.addEventListener('click', load);
    }

    function load() {
      errEl.hidden = true;
      demoEl.hidden = true;
      bodyEl.hidden = false;
      statsEl.innerHTML = '<div class="kpi"><div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line" style="width:50%;height:24px"></div></div></div>'.repeat(4);
      Promise.all([
        GeoAPI.all('users', { includeArchived: true, sort: 'createdAt', dir: 'desc' }),
        GeoAPI.all('submissions', { sort: 'submittedAt', dir: 'desc' }),
        GeoAPI.all('assignments'),
        GeoAPI.all('quizResults', { sort: 'at', dir: 'desc' }),
        GeoAPI.all('activity', { sort: 'at', dir: 'desc' }),
        GeoAPI.all('regions', { includeArchived: true })
      ]).then(function (res) {
        renderAll({
          users: res[0].items,
          submissions: res[1].items,
          assignments: res[2].items,
          quizResults: res[3].items,
          activity: res[4].items,
          regions: res[5].items
        });
      }).catch(function (err) { renderRealError(err.message); });
    }

    Geo.qsa('[data-demo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-demo');
        if (mode === 'empty') renderEmptyDemo();
        else if (mode === 'error') renderErrorDemo();
        else {
          load();
          Geo.toast('Đã tải lại dữ liệu mẫu.', 'success');
        }
      });
    });

    load();
  });
})();
