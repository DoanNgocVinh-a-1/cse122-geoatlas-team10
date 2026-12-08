/* teacher-dashboard.js — KPI, bảng học sinh, danh sách chờ chấm và biểu đồ điểm */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var statsEl = Geo.qs('#stats');
    var pendingEl = Geo.qs('#pending-list');
    var chartEl = Geo.qs('#score-chart');
    var errEl = Geo.qs('#dash-error');
    var bodyEl = Geo.qs('#dash-body');
    if (!statsEl) return;

    var table = null;

    function kpi(label, value, note, icon, tone) {
      return '<div class="kpi"><div class="kpi-top"><span class="kpi-label">' + Geo.esc(label) + '</span>' +
        '<span class="kpi-icon' + (tone ? ' kpi-icon--' + tone : '') + '">' + Geo.icon(icon, 20) + '</span></div>' +
        '<div class="kpi-value">' + value + '</div><div class="kpi-note">' + Geo.esc(note) + '</div></div>';
    }

    function buildTable() {
      if (table) return;
      table = Geo.Table({
        root: '#student-table',
        entity: 'users',
        search: '#student-search',
        count: '#student-count',
        pager: '#student-pager',
        searchIn: ['name', 'email'],
        where: { role: 'student' },
        sort: 'name',
        caption: 'Danh sách học sinh theo lớp',
        filters: [
          { el: '#student-class', key: 'klass' },
          { el: '#student-status', key: 'status' }
        ],
        columns: [
          {
            key: 'name', label: 'Học sinh', render: function (u) {
              return '<div class="flex"><span class="avatar">' + Geo.esc(Geo.initials(u.name)) + '</span>' +
                '<div><div class="cell-main">' + Geo.esc(u.name) + '</div><div class="cell-sub">' + Geo.esc(u.email) + '</div></div></div>';
            }
          },
          { key: 'klass', label: 'Lớp', render: function (u) { return Geo.esc(u.klass || '—'); } },
          { key: 'avgScore', label: 'Điểm TB', render: function (u) { return u.avgScore === null ? '—' : Geo.num(u.avgScore, 1); } },
          { key: 'status', label: 'Trạng thái', render: function (u) { return Geo.statusBadge(u.status); } },
          { key: 'lastLogin', label: 'Đăng nhập cuối', render: function (u) { return Geo.dateTime(u.lastLogin); } }
        ],
        empty: { icon: 'users', title: 'Chưa có học sinh', text: 'Tài khoản học sinh sẽ hiện tại đây khi được tạo.' }
      });
    }

    function renderPending(pending, students, assignments) {
      if (!pending.length) {
        pendingEl.innerHTML = Geo.emptyHTML({ icon: 'checkCircle', title: 'Đã chấm hết', text: 'Không còn bài nào chờ chấm điểm.', actionLabel: 'Giao bài mới', href: 'teacher-assignment.html' });
        return;
      }
      pendingEl.innerHTML = '<div class="rank-list">' + pending.map(function (s) {
        var student = students.filter(function (u) { return u.id === s.studentId; })[0];
        var asg = assignments.filter(function (a) { return a.id === s.assignmentId; })[0];
        return '<div class="rank-item">' +
          '<span class="avatar">' + Geo.esc(Geo.initials(student ? student.name : 'HS')) + '</span>' +
          '<div class="grow"><div class="cell-main">' + Geo.esc(student ? student.name : 'Học sinh') + '</div>' +
          '<div class="cell-sub">' + Geo.esc(asg ? asg.title : 'Bài tập') + '</div></div>' +
          '<div class="flex">' + Geo.statusBadge(s.status) +
          '<a class="btn btn--secondary btn--sm" href="teacher-assignment.html?assignment=' + encodeURIComponent(s.assignmentId) + '">Chấm</a></div>' +
          '</div>';
      }).join('') + '</div>';
    }

    function renderChart(students) {
      var active = students.filter(function (u) { return u.status === 'active' && u.avgScore !== null; });
      if (!active.length) {
        chartEl.innerHTML = Geo.emptyHTML({ icon: 'chart', title: 'Chưa có điểm', text: 'Điểm trung bình sẽ hiện khi học sinh hoàn thành bài.' });
        return;
      }
      var bars = active.map(function (u) {
        var h = Math.max(4, Math.round(u.avgScore / 10 * 100));
        var label = u.name.split(' ').pop();
        return '<div class="bar" title="' + Geo.esc(u.name + ': ' + Geo.num(u.avgScore, 1)) + '"><span class="bar-value">' + Geo.num(u.avgScore, 1) + '</span>' +
          '<span class="bar-fill" style="height:' + h + '%"></span></div>';
      }).join('');
      var labels = active.map(function (u) { return '<span>' + Geo.esc(u.name.split(' ').pop()) + '</span>'; }).join('');
      chartEl.innerHTML = '<div class="chart-bars" role="img" aria-label="Biểu đồ cột điểm trung bình của ' + active.length + ' học sinh">' + bars + '</div>' +
        '<div class="bar-labels">' + labels + '</div>';
    }

    function renderStats(students, assignments, pending) {
      var active = students.filter(function (u) { return u.status === 'active'; });
      var scored = active.filter(function (u) { return u.avgScore !== null; });
      var avg = scored.length ? scored.reduce(function (sum, u) { return sum + u.avgScore; }, 0) / scored.length : 0;
      var open = assignments.filter(function (a) { return a.status === 'open'; });
      statsEl.innerHTML =
        kpi('Học sinh', Geo.num(students.length), active.length + ' đang hoạt động', 'users', 'neutral') +
        kpi('Bài đang mở', Geo.num(open.length), 'Trong tổng ' + assignments.length + ' bài giao', 'file', 'neutral') +
        kpi('Chờ chấm', Geo.num(pending.length), pending.length ? 'Cần phản hồi sớm' : 'Đã xử lý xong', 'clock', pending.length ? 'warning' : 'neutral') +
        kpi('Điểm trung bình', Geo.num(avg, 1), 'Thang điểm 10', 'chart', 'neutral');
    }

    function load() {
      errEl.hidden = true;
      buildTable();
      Promise.all([
        GeoAPI.all('users', { where: { role: 'student' }, sort: 'name' }),
        GeoAPI.all('assignments'),
        GeoAPI.all('submissions')
      ]).then(function (res) {
        var students = res[0].items;
        var assignments = res[1].items;
        var submissions = res[2].items;
        var pending = submissions.filter(function (s) { return s.status === 'submitted' || s.status === 'late'; })
          .sort(function (a, b) { return new Date(a.submittedAt) - new Date(b.submittedAt); });
        renderStats(students, assignments, pending);
        renderPending(pending, students, assignments);
        renderChart(students);
      }).catch(function (err) {
        bodyEl.hidden = true;
        errEl.hidden = false;
        errEl.innerHTML = Geo.errorHTML(err.message);
        var retry = errEl.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', function () { bodyEl.hidden = false; load(); });
      });
    }

    load();
  });
})();
