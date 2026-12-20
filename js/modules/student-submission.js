/* student-submission.js — danh sách bài được giao, nộp bài, xem điểm và nhận xét */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var listEl = Geo.qs('#assignment-list');
    var panelEl = Geo.qs('#submission-panel');
    if (!listEl || !panelEl) return;

    var user = GeoAPI.currentUser() || { id: 'u4', name: 'Phạm Gia Linh', klass: '12A1' };
    var klass = user.klass || '12A1';
    var assignments = [], submissions = [], lessons = [];
    var state = { filter: 'all', selectedId: null, error: false };

    function lessonOf(id) {
      return lessons.filter(function (l) { return l.id === id; })[0];
    }
    function subOf(assignmentId) {
      return submissions.filter(function (s) { return s.assignmentId === assignmentId; })[0];
    }
    function isOverdue(a) {
      return new Date(a.dueAt).getTime() < Date.now();
    }
    function statusOf(a) {
      var s = subOf(a.id);
      if (s) return s.status;
      return isOverdue(a) ? 'overdue' : 'none';
    }
    function badgeFor(status) {
      if (status === 'overdue') return '<span class="badge badge--danger">Quá hạn</span>';
      if (status === 'none') return '<span class="badge badge--muted">Chưa nộp</span>';
      return Geo.statusBadge(status);
    }
    function statusText(status) {
      if (status === 'overdue') return 'Quá hạn';
      if (status === 'none') return 'Chưa nộp';
      if (status === 'submitted') return 'Chờ chấm';
      if (status === 'late') return 'Nộp muộn';
      return 'Đã chấm';
    }

    function filtered() {
      return assignments.filter(function (a) {
        var st = statusOf(a);
        if (state.filter === 'todo') return st === 'none' || st === 'overdue';
        if (state.filter === 'submitted') return st === 'submitted' || st === 'late';
        if (state.filter === 'graded') return st === 'graded';
        return true;
      });
    }

    function renderList() {
      var items = filtered();
      Geo.qs('#assignment-count').textContent = items.length + ' bài';
      if (!items.length) {
        listEl.innerHTML = assignments.length
          ? Geo.emptyHTML({ icon: 'search', title: 'Không khớp lọc', text: 'Không có bài nào ở trạng thái này.', actionLabel: 'Xoá lọc', actionAttr: 'data-clear-filter' })
          : Geo.emptyHTML({ icon: 'file', title: 'Chưa có bài tập', text: 'Giáo viên chưa giao bài cho lớp ' + klass + '.', actionLabel: 'Về bảng điều khiển', href: 'student-dashboard.html' });
        return;
      }
      listEl.innerHTML = items.map(function (a) {
        var st = statusOf(a);
        var lesson = lessonOf(a.lessonId);
        return '<button class="assignment-item' + (a.id === state.selectedId ? ' is-active' : '') + '" type="button" data-assign="' + a.id + '" aria-pressed="' + (a.id === state.selectedId) + '">' +
          '<span class="assignment-head"><span class="assignment-title">' + Geo.esc(a.title) + '</span>' + badgeFor(st) + '</span>' +
          '<span class="assignment-meta">' + Geo.esc(lesson ? lesson.title : 'Bài học') + ' · Hạn ' + Geo.dateTime(a.dueAt) + '</span>' +
          '</button>';
      }).join('');
    }

    function renderPanel() {
      if (!assignments.length) {
        panelEl.innerHTML = Geo.emptyHTML({ icon: 'file', title: 'Chưa có bài tập', text: 'Bài được giao sẽ hiện ở cột bên trái.', actionLabel: 'Về bảng điều khiển', href: 'student-dashboard.html' });
        return;
      }
      var a = assignments.filter(function (x) { return x.id === state.selectedId; })[0];
      if (!a) {
        panelEl.innerHTML = Geo.emptyHTML({ icon: 'file', title: 'Chọn một bài', text: 'Chọn bài ở cột bên trái để xem chi tiết và nộp bài.', actionLabel: 'Chọn bài gần nhất', actionAttr: 'data-pick-first' });
        return;
      }
      var s = subOf(a.id);
      var lesson = lessonOf(a.lessonId);
      var st = statusOf(a);
      var header = '<div class="between mb-3"><div><h2>' + Geo.esc(a.title) + '</h2>' +
        '<p class="small muted">' + Geo.esc(lesson ? lesson.title : 'Bài học') + ' · Lớp ' + Geo.esc(a.klass) + ' · Hạn ' + Geo.dateTime(a.dueAt) + '</p></div>' +
        badgeFor(st) + '</div>';
      var body = '';

      if (s && s.status === 'graded') {
        body = '<div class="alert alert--success">Bài đã được chấm' + (s.submittedAt ? ' · nộp lúc ' + Geo.dateTime(s.submittedAt) : '') + '.</div>' +
          '<div class="flex flex--lg flex-wrap mt-4">' +
          '<div class="score-box"><span class="score-value">' + Geo.num(s.score, 1) + '</span><span class="muted">/ 10 điểm</span></div>' +
          '<div><div class="small muted">Nhận xét của giáo viên</div><p class="mt-1">' + Geo.esc(s.feedback || 'Chưa có nhận xét.') + '</p></div></div>' +
          '<h3 class="mt-5">Bài làm đã nộp</h3>' +
          '<div class="submission-content mt-2">' + Geo.esc(s.content) + '</div>';
      } else {
        var lateWarn = isOverdue(a) && !s
          ? '<div class="alert alert--warning">Đã quá hạn nộp. Bài gửi bây giờ sẽ được đánh dấu nộp muộn.</div>'
          : '';
        if (s) {
          lateWarn = '<div class="alert alert--info">Bài đã nộp' + (s.submittedAt ? ' lúc ' + Geo.dateTime(s.submittedAt) : '') + ', đang chờ giáo viên chấm. Bạn có thể cập nhật trước khi được chấm.</div>';
          body = lateWarn + '<h3 class="mt-4">Bài làm đã nộp</h3>' +
            '<div class="submission-content mt-2">' + Geo.esc(s.content) + '</div>';
        } else {
          body = lateWarn;
        }
        body += '<form id="submission-form" novalidate class="mt-5">' +
          '<div class="field"><label for="submission-content">Nội dung bài làm</label>' +
          '<textarea class="textarea" id="submission-content" rows="7" placeholder="Trình bày bài làm của bạn...">' + (s ? Geo.esc(s.content) : '') + '</textarea>' +
          '<span class="hint">Tối thiểu 20 ký tự (nếu không đính kèm tệp).</span></div>' +
          '<div class="field mt-4"><label for="submission-file">Đính kèm tệp (tuỳ chọn)</label>' +
          '<div class="file-picker">' +
          '<input class="sr-only" id="submission-file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip,.rar">' +
          '<label class="btn btn--sm" for="submission-file">Chọn tệp</label>' +
          '<span class="file-picker-name muted" id="file-picker-name">Chưa chọn tệp nào</span>' +
          '</div>' +
          '<span class="hint">PDF, Word, ảnh, ZIP. Tối đa 2 MB.</span>' +
          '<div id="file-info" class="mt-2"></div></div>' +
          '<div class="between mt-4"><span class="small muted">Điểm tối đa 10</span>' +
          '<button class="btn btn--primary" type="submit">' + (s ? 'Cập nhật bài nộp' : 'Nộp bài') + '</button></div>' +
          '</form>';
      }
      panelEl.innerHTML = header + body;
    }

    function renderAll() {
      renderList();
      renderPanel();
    }

    function pickFirst() {
      var items = filtered();
      var open = items.filter(function (a) { return !subOf(a.id); })[0];
      state.selectedId = open ? open.id : (items.length ? items[0].id : (assignments[0] ? assignments[0].id : null));
    }

    function load() {
      state.error = false;
      Geo.qs('#assignment-count').textContent = '';
      listEl.innerHTML = '<div class="skeleton" aria-hidden="true"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>';
      panelEl.setAttribute('aria-busy', 'true');
      panelEl.innerHTML = '<div class="skeleton" aria-hidden="true"><div class="skeleton-line" style="width:60%"></div><div class="skeleton-line"></div><div class="skeleton-line" style="height:140px"></div></div>';

      Promise.all([
        GeoAPI.all('assignments', { where: { klass: klass }, sort: 'dueAt', dir: 'asc' }),
        GeoAPI.all('submissions', { where: { studentId: user.id } }),
        GeoAPI.all('lessons')
      ]).then(function (res) {
        assignments = res[0].items;
        submissions = res[1].items;
        lessons = res[2].items;
        panelEl.removeAttribute('aria-busy');
        var param = new URLSearchParams(location.search).get('assignment');
        if (param && assignments.some(function (a) { return a.id === param; })) {
          state.selectedId = param;
        } else if (!state.selectedId) {
          pickFirst();
        }
        renderAll();
      }).catch(function (err) {
        state.error = true;
        panelEl.removeAttribute('aria-busy');
        panelEl.innerHTML = Geo.emptyHTML({ icon: 'alert', title: 'Không tải được bài làm', text: 'Thử lại để xem bài được giao.' });
        listEl.innerHTML = Geo.errorHTML(err.message);
        var retry = listEl.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
      });
    }

    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-assign]');
      if (btn) {
        state.selectedId = btn.getAttribute('data-assign');
        renderAll();
        return;
      }
      if (e.target.closest('[data-clear-filter]')) {
        state.filter = 'all';
        Geo.qs('#sub-filter').value = 'all';
        renderAll();
      }
    });

    panelEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-pick-first]')) {
        pickFirst();
        renderAll();
      }
    });

    Geo.qs('#sub-filter').addEventListener('change', function (e) {
      state.filter = e.target.value;
      renderList();
    });

    var MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
    var ALLOWED_TYPES = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.zip', '.rar'];
    var selectedFile = null;

    function formatFileSize(bytes) {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function showFileInfo(file) {
      var infoEl = Geo.qs('#file-info', panelEl);
      var nameEl = Geo.qs('#file-picker-name', panelEl);
      if (nameEl) nameEl.textContent = file ? file.name : 'Chưa chọn tệp nào';
      if (!infoEl) return;
      if (!file) {
        infoEl.innerHTML = '';
        return;
      }
      var icon = '📄';
      if (file.type.startsWith('image/')) icon = '🖼️';
      else if (file.name.endsWith('.pdf')) icon = '📕';
      else if (file.name.endsWith('.zip') || file.name.endsWith('.rar')) icon = '📦';
      infoEl.innerHTML = '<div class="flex">' +
        '<span>' + icon + '</span>' +
        '<span class="grow"><strong>' + Geo.esc(file.name) + '</strong> <span class="muted">(' + formatFileSize(file.size) + ')</span></span>' +
        '<button class="btn btn--sm" type="button" id="remove-file">✕</button></div>';
      Geo.qs('#remove-file', infoEl).addEventListener('click', function () {
        selectedFile = null;
        Geo.qs('#submission-file').value = '';
        showFileInfo(null);
      });
    }

    panelEl.addEventListener('change', function (e) {
      if (e.target.id === 'submission-file') {
        var file = e.target.files[0];
        if (!file) {
          selectedFile = null;
          showFileInfo(null);
          return;
        }
        var ext = '.' + file.name.split('.').pop().toLowerCase();
        if (ALLOWED_TYPES.indexOf(ext) === -1) {
          Geo.toast('Định dạng tệp không được hỗ trợ.', 'error');
          e.target.value = '';
          selectedFile = null;
          showFileInfo(null);
          return;
        }
        if (file.size > MAX_FILE_SIZE) {
          Geo.toast('Tệp quá 2 MB. Vui lòng chọn tệp nhỏ hơn.', 'error');
          e.target.value = '';
          selectedFile = null;
          showFileInfo(null);
          return;
        }
        selectedFile = file;
        showFileInfo(file);
      }
    });

    panelEl.addEventListener('submit', function (e) {
      if (e.target.id !== 'submission-form') return;
      e.preventDefault();
      var a = assignments.filter(function (x) { return x.id === state.selectedId; })[0];
      if (!a) return;
      var textarea = Geo.qs('#submission-content', panelEl);
      var content = textarea.value.trim();
      if (!selectedFile && content.length < 20) {
        Geo.fieldError(textarea, 'Vui lòng nhập ít nhất 20 ký tự hoặc đính kèm tệp.');
        textarea.focus();
        return;
      }
      Geo.clearFieldError(textarea);
      var btn = Geo.qs('#submission-form [type="submit"]', panelEl);
      var existing = subOf(a.id);
      var late = new Date(a.dueAt).getTime() < Date.now();
      var payload = {
        assignmentId: a.id,
        studentId: user.id,
        content: content,
        file: null,
        status: late ? 'late' : 'submitted',
        submittedAt: new Date().toISOString()
      };
      Geo.setBusy(btn, true, 'Đang gửi...');
      if (selectedFile) {
        var reader = new FileReader();
        reader.onload = function () {
          payload.file = {
            name: selectedFile.name,
            type: selectedFile.type,
            size: selectedFile.size,
            data: reader.result
          };
          submitPayload(payload, existing, btn);
        };
        reader.onerror = function () {
          Geo.setBusy(btn, false);
          Geo.toast('Không đọc được tệp.', 'error');
        };
        reader.readAsDataURL(selectedFile);
      } else {
        submitPayload(payload, existing, btn);
      }
    });

    function submitPayload(payload, existing, btn) {
      var req = existing
        ? GeoAPI.update('submissions', existing.id, payload)
        : GeoAPI.create('submissions', Object.assign({ score: null, feedback: '' }, payload));
      req.then(function (saved) {
        var idx = submissions.findIndex(function (s) { return s.id === saved.id; });
        if (idx >= 0) submissions[idx] = saved;
        else submissions.push(saved);
        selectedFile = null;
        Geo.toast(existing ? 'Đã cập nhật bài nộp.' : 'Đã nộp bài thành công.');
        renderAll();
      }).catch(function (err) {
        Geo.setBusy(btn, false);
        Geo.toast(err.message, 'error');
      });
    }

    load();
  });
})();
