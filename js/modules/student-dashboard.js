/* student-dashboard.js — KPI, tiến độ khám phá vùng, bài sắp hạn và hoạt động */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var content = Geo.qs('#dash-content');
    if (!content) return;
    var errorBox = Geo.qs('#dash-error');
    var regionProgress = Geo.qs('#region-progress');
    var dueList = Geo.qs('#due-list');
    var activityList = Geo.qs('#activity-list');
    var greeting = Geo.qs('#dash-greeting');
    var sub = Geo.qs('#dash-sub');

    var demoStudent = { id: 'u4', name: 'Phạm Gia Linh', klass: '12A1', avgScore: 8.6 };
    var student = GeoAPI.currentUser() || demoStudent;
    var firstName = String(student.name || 'bạn').trim().split(/\s+/).pop();

    Geo.qsa('[data-kpi-icon]').forEach(function (el) {
      el.innerHTML = Geo.icon(el.getAttribute('data-kpi-icon'), 18);
    });
    greeting.textContent = 'Xin chào, ' + firstName;
    sub.textContent = 'Lớp ' + (student.klass || '—') + ' · Tổng quan tiến độ học Địa lý.';

    function exploredKey() { return 'geoatlas.explored.' + student.id; }

    function getExplored() {
      try {
        var raw = localStorage.getItem(exploredKey());
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (err) { /* bỏ qua */ }
      var seed = ['r1', 'r2', 'r5'];
      try { localStorage.setItem(exploredKey(), JSON.stringify(seed)); } catch (err) { /* bỏ qua */ }
      return seed;
    }

    function daysLeft(dueAt) {
      var diff = new Date(dueAt).getTime() - Date.now();
      return Math.ceil(diff / 86400000);
    }

    function renderProgress(regions, explored) {
      regionProgress.innerHTML = regions.map(function (region) {
        var seen = explored.indexOf(region.id) !== -1;
        return '<div class="progress-row">' +
          '<div class="between"><span class="progress-label">' + Geo.esc(region.name) + '</span>' +
          (seen ? '<span class="badge badge--success">Đã khám phá</span>' : '<span class="badge badge--muted">Chưa xem</span>') + '</div>' +
          '<div class="progress"><span style="width:' + (seen ? 100 : 0) + '%"></span></div>' +
          '<div class="progress-meta">' + Geo.num(region.landmarkCount) + ' địa danh · ' + Geo.esc(region.terrain) + '</div>' +
          '</div>';
      }).join('');
    }

    function renderDue(items) {
      if (!items.length) {
        dueList.innerHTML = Geo.emptyHTML({
          icon: 'checkCircle', title: 'Không có bài sắp hạn',
          text: 'Bạn đã nộp đủ các bài đang mở.', actionLabel: 'Xem bài đã nộp', href: 'student-submission.html'
        });
        return;
      }
      dueList.innerHTML = items.map(function (assignment) {
        var left = daysLeft(assignment.dueAt);
        var badge = left < 0
          ? '<span class="badge badge--danger">Quá hạn</span>'
          : left <= 3 ? '<span class="badge badge--warning">Còn ' + left + ' ngày</span>'
          : '<span class="badge badge--muted">Còn ' + left + ' ngày</span>';
        return '<div class="due-item">' +
          '<span class="activity-icon">' + Geo.icon('file', 18) + '</span>' +
          '<div class="due-body"><div class="due-title">' + Geo.esc(assignment.title) + '</div>' +
          '<div class="due-meta">Hạn nộp ' + Geo.date(assignment.dueAt) + '</div>' +
          '<div class="mt-2">' + badge + '</div></div>' +
          '<a class="btn btn--sm" href="student-submission.html?assignment=' + encodeURIComponent(assignment.id) + '">Nộp</a>' +
          '</div>';
      }).join('');
    }

    function activityIcon(action) {
      if (/quiz/i.test(action)) return 'quiz';
      if (/chấm/i.test(action)) return 'checkCircle';
      if (/nộp/i.test(action)) return 'upload';
      if (/cấu hình|tài khoản/i.test(action)) return 'settings';
      if (/soạn/i.test(action)) return 'book';
      return 'file';
    }

    function renderActivity(items, users) {
      if (!items.length) {
        activityList.innerHTML = Geo.emptyHTML({ icon: 'clock', title: 'Chưa có hoạt động', text: 'Hoạt động của lớp sẽ xuất hiện tại đây.' });
        return;
      }
      activityList.innerHTML = '<div class="activity-list">' + items.slice(0, 5).map(function (act) {
        var actor = users.filter(function (u) { return u.id === act.actorId; })[0];
        return '<div class="activity-item">' +
          '<span class="activity-icon">' + Geo.icon(activityIcon(act.action), 18) + '</span>' +
          '<div class="activity-text"><span class="strong">' + Geo.esc(actor ? actor.name : 'Hệ thống') + '</span> ' +
          Geo.esc(act.action.toLowerCase()) + ' · ' + Geo.esc(act.target) +
          '<div class="activity-meta">' + Geo.dateTime(act.at) + '</div></div></div>';
      }).join('') + '</div>';
    }

    function init() {
      errorBox.hidden = true;
      content.hidden = false;
      content.setAttribute('aria-busy', 'true');
      regionProgress.innerHTML = Geo.skeletonHTML(4, 2);
      dueList.innerHTML = Geo.skeletonHTML(3, 2);
      activityList.innerHTML = Geo.skeletonHTML(3, 2);

      Promise.all([
        GeoAPI.all('quizResults', { where: { studentId: student.id }, sort: 'at', dir: 'desc' }),
        GeoAPI.all('assignments', { where: { klass: student.klass } }),
        GeoAPI.all('submissions', { where: { studentId: student.id } }),
        GeoAPI.all('regions', { sort: 'name', dir: 'asc' }),
        GeoAPI.all('activity', { sort: 'at', dir: 'desc' }),
        GeoAPI.all('users')
      ]).then(function (res) {
        var results = res[0].items;
        var assignments = res[1].items;
        var submissions = res[2].items;
        var regions = res[3].items;
        var acts = res[4].items;
        var users = res[5].items;

        var explored = getExplored();
        var seenRegions = regions.filter(function (r) { return explored.indexOf(r.id) !== -1; });

        var avg = results.length
          ? results.reduce(function (sum, r) { return sum + (r.score / r.total) * 10; }, 0) / results.length
          : Number(student.avgScore || 0);

        Geo.qs('#kpi-avg').textContent = Geo.num(avg, 1);
        Geo.qs('#kpi-avg-note').textContent = results.length ? 'Tính từ ' + results.length + ' lượt quiz' : 'Điểm trung bình môn';
        Geo.qs('#kpi-quiz').textContent = Geo.num(results.length);
        Geo.qs('#kpi-regions').textContent = Geo.num(seenRegions.length) + '/8';

        var submittedIds = submissions.map(function (s) { return s.assignmentId; });
        var openAssignments = assignments.filter(function (a) {
          return a.status === 'open' && submittedIds.indexOf(a.id) === -1;
        });
        Geo.qs('#kpi-due').textContent = Geo.num(openAssignments.length);
        var dueNote = openAssignments.length ? 'Cần hoàn thành sớm' : 'Đã nộp đủ bài đang mở';
        var dueNoteEl = Geo.qs('#kpi-due').parentElement.querySelector('.kpi-note');
        if (dueNoteEl) dueNoteEl.textContent = dueNote;

        renderProgress(regions, explored);
        renderDue(openAssignments.sort(function (a, b) { return new Date(a.dueAt) - new Date(b.dueAt); }));
        renderActivity(acts, users);
        content.setAttribute('aria-busy', 'false');
      }).catch(function (err) {
        content.hidden = true;
        errorBox.hidden = false;
        errorBox.innerHTML = Geo.errorHTML(err.message);
        var retry = errorBox.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', init);
      });
    }

    init();
  });
})();
