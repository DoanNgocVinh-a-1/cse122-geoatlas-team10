/* teacher-assignment.js — giao bài, xem bài nộp và chấm điểm kèm nhận xét */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var assignmentRoot = Geo.qs('#assignment-table');
    var submissionRoot = Geo.qs('#submission-table');
    if (!assignmentRoot || !submissionRoot) return;

    var users = [], lessons = [], assignments = [], submissions = [];
    var assignmentTable = null, submissionTable = null;
    var initialAssignment = new URLSearchParams(location.search).get('assignment') || '';

    function userOf(id) { return users.filter(function (u) { return u.id === id; })[0]; }
    function lessonOf(id) { return lessons.filter(function (l) { return l.id === id; })[0]; }
    function assignmentOf(id) { return assignments.filter(function (a) { return a.id === id; })[0]; }
    function classSize(klass) { return users.filter(function (u) { return u.role === 'student' && u.klass === klass && u.status !== 'archived'; }).length; }
    function submittedCount(assignmentId) { return submissions.filter(function (s) { return s.assignmentId === assignmentId; }).length; }
    function formatFileSize(bytes) {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function fillAssignmentFilter() {
      var sel = Geo.qs('#sub-assignment');
      var current = sel.value;
      sel.innerHTML = '<option value="">Tất cả bài tập</option>' + assignments.map(function (a) {
        return '<option value="' + a.id + '">' + Geo.esc(a.title) + ' · ' + Geo.esc(a.klass) + '</option>';
      }).join('');
      sel.value = current;
      if (sel.value !== current) sel.value = '';
    }

    function buildTables() {
      if (assignmentTable) return;
      fillAssignmentFilter();
      if (initialAssignment) {
        var sel = Geo.qs('#sub-assignment');
        if (assignments.some(function (a) { return a.id === initialAssignment; })) sel.value = initialAssignment;
        initialAssignment = '';
      }
      assignmentTable = Geo.Table({
        root: assignmentRoot,
        entity: 'assignments',
        search: '#asg-search',
        count: '#assignment-count',
        pager: '#assignment-pager',
        searchIn: ['title'],
        sort: 'dueAt',
        dir: 'desc',
        caption: 'Danh sách bài tập đã giao',
        filters: [
          { el: '#asg-class', key: 'klass' },
          { el: '#asg-status', key: 'status' }
        ],
        columns: [
          {
            key: 'title', label: 'Bài tập', render: function (a) {
              var lesson = lessonOf(a.lessonId);
              return '<div><div class="cell-main">' + Geo.esc(a.title) + '</div><div class="cell-sub">' + Geo.esc(lesson ? lesson.title : 'Bài học') + '</div></div>';
            }
          },
          { key: 'klass', label: 'Lớp', render: function (a) { return Geo.esc(a.klass); } },
          { key: 'dueAt', label: 'Hạn nộp', render: function (a) { return Geo.dateTime(a.dueAt); } },
          { key: 'submitted', label: 'Bài nộp', sortable: false, render: function (a) { return submittedCount(a.id) + '/' + classSize(a.klass) + ' học sinh'; } },
          { key: 'status', label: 'Trạng thái', render: function (a) { return Geo.statusBadge(a.status); } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, class: 'cell-actions', render: function (a) {
              return '<div class="table-actions">' +
                '<button class="btn btn--sm" type="button" data-action="submissions">Bài nộp</button>' +
                '<button class="icon-btn" type="button" data-action="edit" aria-label="Sửa ' + Geo.esc(a.title) + '">' + Geo.icon('pencil', 16) + '</button>' +
                '<button class="icon-btn" type="button" data-action="toggle" aria-label="' + (a.status === 'open' ? 'Đóng' : 'Mở') + ' bài ' + Geo.esc(a.title) + '">' +
                Geo.icon(a.status === 'open' ? 'lock' : 'play', 16) + '</button>' +
                '</div>';
            }
          }
        ],
        empty: {
          icon: 'file', title: 'Chưa giao bài', text: 'Tạo bài tập đầu tiên cho lớp của bạn.',
          actionLabel: 'Giao bài mới', onAction: function () { openAssignmentForm(null); }
        },
        onAction: function (action, row) {
          if (action === 'edit') openAssignmentForm(row);
          if (action === 'toggle') toggleAssignment(row);
          if (action === 'submissions') {
            var sel = Geo.qs('#sub-assignment');
            sel.value = row.id;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            Geo.qs('#sub-status').value = '';
            Geo.qs('#submissions-title').scrollIntoView({ block: 'start' });
          }
        }
      });

      submissionTable = Geo.Table({
        root: submissionRoot,
        entity: 'submissions',
        search: '#sub-search',
        count: '#submission-count',
        pager: '#submission-pager',
        searchIn: ['content'],
        sort: 'submittedAt',
        dir: 'desc',
        caption: 'Danh sách bài nộp của học sinh',
        filters: [
          { el: '#sub-assignment', key: 'assignmentId' },
          { el: '#sub-status', key: 'status' }
        ],
        columns: [
          {
            key: 'studentId', label: 'Học sinh', sortable: false, render: function (s) {
              var u = userOf(s.studentId);
              return '<div class="flex"><span class="avatar">' + Geo.esc(Geo.initials(u ? u.name : 'HS')) + '</span>' +
                '<div><div class="cell-main">' + Geo.esc(u ? u.name : s.studentId) + '</div><div class="cell-sub">' + Geo.esc(u ? u.klass || '' : '') + '</div></div></div>';
            }
          },
          { key: 'assignmentId', label: 'Bài tập', sortable: false, render: function (s) { var a = assignmentOf(s.assignmentId); return Geo.esc(a ? a.title : '—'); } },
          { key: 'submittedAt', label: 'Nộp lúc', render: function (s) { return Geo.dateTime(s.submittedAt); } },
          { key: 'status', label: 'Trạng thái', render: function (s) { return Geo.statusBadge(s.status); } },
          { key: 'score', label: 'Điểm', render: function (s) { return s.score === null || s.score === undefined ? '—' : '<strong>' + Geo.num(s.score, 1) + '</strong>'; } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, class: 'cell-actions', render: function (s) {
              return '<div class="table-actions"><button class="btn btn--sm' + (s.status === 'graded' ? '' : ' btn--primary') + '" type="button" data-action="grade">' +
                (s.status === 'graded' ? 'Sửa điểm' : 'Chấm') + '</button></div>';
            }
          }
        ],
        empty: { icon: 'file', title: 'Chưa có bài nộp', text: 'Bài nộp của học sinh sẽ hiện tại đây.' },
        onAction: function (action, row) {
          if (action === 'grade') openGradeForm(row);
        }
      });
    }

    /* ---------- Giao bài ---------- */
    function defaultDue() {
      var d = new Date();
      d.setDate(d.getDate() + 7);
      d.setHours(17, 0, 0, 0);
      function p(n) { return n < 10 ? '0' + n : String(n); }
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T17:00';
    }

    function openAssignmentForm(assignment) {
      var editing = !!assignment;
      var lessonOptions = lessons.filter(function (l) { return l.status !== 'archived'; }).map(function (l) {
        return '<option value="' + l.id + '"' + (editing && assignment.lessonId === l.id ? ' selected' : '') + '>' + Geo.esc(l.title) + '</option>';
      }).join('');
      var due = editing ? String(assignment.dueAt).slice(0, 16) : defaultDue();
      var body = '<form id="assignment-form" novalidate><div class="form-grid">' +
        '<div class="field field--full"><label for="af-title">Tiêu đề bài tập</label><input class="input" id="af-title" value="' + (editing ? Geo.esc(assignment.title) : '') + '"></div>' +
        '<div class="field"><label for="af-klass">Lớp</label><select class="select" id="af-klass">' +
        '<option value="">Chọn lớp</option><option value="12A1"' + (editing && assignment.klass === '12A1' ? ' selected' : '') + '>12A1</option>' +
        '<option value="12A2"' + (editing && assignment.klass === '12A2' ? ' selected' : '') + '>12A2</option></select></div>' +
        '<div class="field"><label for="af-lesson">Bài học</label><select class="select" id="af-lesson"><option value="">Chọn bài học</option>' + lessonOptions + '</select></div>' +
        '<div class="field"><label for="af-due">Hạn nộp</label><input class="input" id="af-due" type="datetime-local" value="' + due + '"></div>' +
        '<div class="field"><label for="af-status">Trạng thái</label><select class="select" id="af-status">' +
        '<option value="open"' + (!editing || assignment.status === 'open' ? ' selected' : '') + '>Đang mở</option>' +
        '<option value="closed"' + (editing && assignment.status === 'closed' ? ' selected' : '') + '>Đã đóng</option></select></div>' +
        '</div></form>';
      Geo.openModal({
        title: editing ? 'Sửa bài tập' : 'Giao bài mới',
        body: body,
        footer: '<button class="btn" type="button" data-modal-close>Huỷ</button>' +
          '<button class="btn btn--primary" type="submit" form="assignment-form">' + (editing ? 'Lưu thay đổi' : 'Giao bài') + '</button>',
        onMount: function (modal, close) {
          var form = Geo.qs('#assignment-form', modal);
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            var title = Geo.qs('#af-title', form), klass = Geo.qs('#af-klass', form), lesson = Geo.qs('#af-lesson', form);
            var dueInput = Geo.qs('#af-due', form);
            [title, klass, lesson, dueInput].forEach(Geo.clearFieldError);
            var ok = true;
            if (!title.value.trim()) { Geo.fieldError(title, 'Vui lòng nhập tiêu đề.'); ok = false; }
            if (!klass.value) { Geo.fieldError(klass, 'Vui lòng chọn lớp.'); ok = false; }
            if (!lesson.value) { Geo.fieldError(lesson, 'Vui lòng chọn bài học.'); ok = false; }
            if (!dueInput.value) { Geo.fieldError(dueInput, 'Vui lòng chọn hạn nộp.'); ok = false; }
            if (!ok) return;
            var payload = {
              title: title.value.trim(), klass: klass.value, lessonId: lesson.value,
              dueAt: dueInput.value, status: Geo.qs('#af-status', form).value
            };
            var btn = modal.querySelector('[form="assignment-form"]');
            Geo.setBusy(btn, true, 'Đang lưu...');
            var req = editing ? GeoAPI.update('assignments', assignment.id, payload) : GeoAPI.create('assignments', payload);
            req.then(function () {
              close();
              Geo.toast(editing ? 'Đã cập nhật bài tập.' : 'Đã giao bài mới.');
              return loadLookups();
            }).then(function () {
              fillAssignmentFilter();
              assignmentTable.reload();
              submissionTable.reload();
            }).catch(function (err) {
              Geo.setBusy(btn, false);
              Geo.toast(err.message, 'error');
            });
          });
        }
      });
    }

    function toggleAssignment(assignment) {
      var next = assignment.status === 'open' ? 'closed' : 'open';
      GeoAPI.update('assignments', assignment.id, { status: next }).then(function () {
        Geo.toast(next === 'closed' ? 'Đã đóng bài tập.' : 'Đã mở lại bài tập.');
        loadLookups().then(function () { assignmentTable.reload(); });
      }).catch(function (err) { Geo.toast(err.message, 'error'); });
    }

    /* ---------- Chấm bài ---------- */
    function openGradeForm(submission) {
      var student = userOf(submission.studentId);
      var assignment = assignmentOf(submission.assignmentId);
      var graded = submission.status === 'graded';
      var fileHTML = '';
      if (submission.file) {
        var icon = '📄';
        if (submission.file.type.startsWith('image/')) icon = '🖼️';
        else if (submission.file.name.endsWith('.pdf')) icon = '📕';
        else if (submission.file.name.endsWith('.zip') || submission.file.name.endsWith('.rar')) icon = '📦';
        var preview = '';
        if (submission.file.type.startsWith('image/')) {
          preview = '<div class="mt-3"><img src="' + submission.file.data + '" alt="' + Geo.esc(submission.file.name) + '" style="max-width:400px;border:1px solid var(--border);border-radius:var(--radius-sm)"></div>';
        }
        fileHTML = '<div class="alert alert--info mt-3"><div class="flex" style="gap:var(--sp-2);align-items:center"><span>' + icon + '</span><span class="grow"><strong>' + Geo.esc(submission.file.name) + '</strong> <span class="muted">(' + formatFileSize(submission.file.size) + ')</span></span>' +
          '<a class="btn btn--sm" href="' + submission.file.data + '" download="' + Geo.esc(submission.file.name) + '">Tải xuống</a></div>' + preview + '</div>';
      }
      var body = '<div class="mb-4"><h3>' + Geo.esc(student ? student.name : 'Học sinh') + '</h3>' +
        '<p class="small muted">' + Geo.esc(assignment ? assignment.title : 'Bài tập') + ' · nộp ' + Geo.dateTime(submission.submittedAt) +
        (submission.status === 'late' ? ' · <span class="badge badge--warning">Nộp muộn</span>' : '') + '</p></div>' +
        (submission.content ? '<div class="submission-content mb-4">' + Geo.esc(submission.content) + '</div>' : '') +
        fileHTML +
        '<form id="grade-form" novalidate><div class="form-grid">' +
        '<div class="field"><label for="gf-score">Điểm (0–10)</label><input class="input" id="gf-score" type="number" min="0" max="10" step="0.5" value="' + (submission.score === null || submission.score === undefined ? '' : submission.score) + '"></div>' +
        '<div class="field field--full"><label for="gf-feedback">Nhận xét</label><textarea class="textarea" id="gf-feedback" rows="4" placeholder="Góp ý cho học sinh...">' + Geo.esc(submission.feedback || '') + '</textarea></div>' +
        '</div></form>';
      Geo.openModal({
        title: graded ? 'Sửa điểm bài nộp' : 'Chấm bài nộp',
        size: 'lg',
        body: body,
        footer: '<button class="btn" type="button" data-modal-close>Huỷ</button>' +
          '<button class="btn btn--primary" type="submit" form="grade-form">Lưu điểm</button>',
        onMount: function (modal, close) {
          var form = Geo.qs('#grade-form', modal);
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            var score = Geo.qs('#gf-score', form), feedback = Geo.qs('#gf-feedback', form);
            [score, feedback].forEach(Geo.clearFieldError);
            if (score.value === '' || Number(score.value) < 0 || Number(score.value) > 10) {
              Geo.fieldError(score, 'Điểm trong khoảng 0 đến 10.');
              return;
            }
            var btn = modal.querySelector('[form="grade-form"]');
            Geo.setBusy(btn, true, 'Đang lưu...');
            GeoAPI.update('submissions', submission.id, {
              score: Number(score.value), feedback: feedback.value.trim(), status: 'graded'
            }).then(function () {
              close();
              Geo.toast('Đã lưu điểm và nhận xét.');
              return loadLookups();
            }).then(function () {
              assignmentTable.reload();
              submissionTable.reload();
            }).catch(function (err) {
              Geo.setBusy(btn, false);
              Geo.toast(err.message, 'error');
            });
          });
        }
      });
    }

    /* ---------- Nạp dữ liệu ---------- */
    function loadLookups() {
      return Promise.all([
        GeoAPI.all('users', { includeArchived: true, sort: 'name' }),
        GeoAPI.all('lessons', { includeArchived: true }),
        GeoAPI.all('assignments', { sort: 'dueAt', dir: 'desc' }),
        GeoAPI.all('submissions', { sort: 'submittedAt', dir: 'desc' })
      ]).then(function (res) {
        users = res[0].items;
        lessons = res[1].items;
        assignments = res[2].items;
        submissions = res[3].items;
      });
    }

    function load() {
      assignmentRoot.innerHTML = '<div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      submissionRoot.innerHTML = '<div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      loadLookups().then(function () {
        buildTables();
        if (assignmentTable) {
          assignmentTable.reload();
          submissionTable.reload();
        }
      }).catch(function (err) {
        assignmentRoot.innerHTML = Geo.errorHTML(err.message);
        submissionRoot.innerHTML = Geo.errorHTML(err.message);
        [assignmentRoot, submissionRoot].forEach(function (root) {
          var btn = root.querySelector('[data-retry]');
          if (btn) btn.addEventListener('click', load);
        });
      });
    }

    Geo.qs('#new-assignment').addEventListener('click', function () { openAssignmentForm(null); });
    load();
  });
})();
