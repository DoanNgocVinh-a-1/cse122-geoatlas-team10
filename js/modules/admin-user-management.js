/* admin-user-management.js — CRUD tài khoản, phân quyền, vô hiệu hóa và thao tác hàng loạt */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var rootEl = Geo.qs('#user-table');
    if (!rootEl) return;
    var me = GeoAPI.currentUser() || { id: 'u1' };
    var selected = {};
    var table = null;

    function currentSelection() {
      return Object.keys(selected).filter(function (id) { return selected[id]; });
    }

    function updateBulkBar() {
      var ids = currentSelection();
      var countEl = Geo.qs('#bulk-count');
      var applyBtn = Geo.qs('#bulk-apply');
      countEl.textContent = ids.length ? 'Đã chọn ' + ids.length + ' tài khoản' : 'Chưa chọn tài khoản nào';
      applyBtn.disabled = ids.length === 0;
    }

    function classOptions(value) {
      return '<option value="">Chưa xếp lớp</option>' +
        ['12A1', '12A2'].map(function (k) {
          return '<option value="' + k + '"' + (value === k ? ' selected' : '') + '>Lớp ' + k + '</option>';
        }).join('');
    }

    function openUserForm(row) {
      var editing = !!row;
      var isSelf = editing && row.id === me.id;
      var role = editing ? row.role : 'student';
      var status = editing ? (row.status === 'archived' ? 'inactive' : row.status) : 'active';
      var body = '<form id="user-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="field field--full"><label for="uf-name">Họ và tên</label><input class="input" id="uf-name" autocomplete="name" required value="' + (editing ? Geo.esc(row.name) : '') + '"></div>' +
        '<div class="field field--full"><label for="uf-email">Email</label><input class="input" id="uf-email" type="email" autocomplete="email" required value="' + (editing ? Geo.esc(row.email) : '') + '"></div>' +
        '<div class="field"><label for="uf-role">Vai trò</label><select class="select" id="uf-role"' + (isSelf ? ' disabled' : '') + '>' +
        '<option value="student"' + (role === 'student' ? ' selected' : '') + '>Học sinh</option>' +
        '<option value="teacher"' + (role === 'teacher' ? ' selected' : '') + '>Giáo viên</option>' +
        '<option value="admin"' + (role === 'admin' ? ' selected' : '') + '>Quản trị viên</option>' +
        '</select>' + (isSelf ? '<p class="hint">Không thể tự đổi vai trò của mình.</p>' : '') + '</div>' +
        '<div class="field" id="uf-class-field"' + (role === 'student' ? '' : ' hidden') + '><label for="uf-class">Lớp</label><select class="select" id="uf-class">' + classOptions(editing ? row.klass : '') + '</select></div>' +
        '<div class="field field--full"><label for="uf-status">Trạng thái</label><select class="select" id="uf-status"' + (isSelf ? ' disabled' : '') + '>' +
        '<option value="active"' + (status === 'active' ? ' selected' : '') + '>Đang hoạt động</option>' +
        '<option value="inactive"' + (status === 'inactive' ? ' selected' : '') + '>Vô hiệu hóa</option>' +
        '</select>' + (isSelf ? '<p class="hint">Không thể tự vô hiệu hóa tài khoản đang đăng nhập.</p>' : '') + '</div>' +
        '<div class="field field--full"><p class="hint">Mật khẩu mặc định của tài khoản là 123456. Người dùng có thể đổi mật khẩu trong trang Cài đặt.</p></div>' +
        '</div></form>';
      Geo.openModal({
        title: editing ? 'Sửa tài khoản' : 'Thêm tài khoản',
        body: body,
        footer: '<button class="btn" type="button" data-modal-close>Huỷ</button>' +
          '<button class="btn btn--primary" type="submit" form="user-form">' + (editing ? 'Lưu thay đổi' : 'Thêm tài khoản') + '</button>',
        onMount: function (modal, close) {
          var form = Geo.qs('#user-form', modal);
          var nameEl = Geo.qs('#uf-name', form);
          var emailEl = Geo.qs('#uf-email', form);
          var roleEl = Geo.qs('#uf-role', form);
          var classField = Geo.qs('#uf-class-field', form);
          var classEl = Geo.qs('#uf-class', form);
          var statusEl = Geo.qs('#uf-status', form);

          roleEl.addEventListener('change', function () {
            classField.hidden = roleEl.value !== 'student';
          });

          form.addEventListener('submit', function (e) {
            e.preventDefault();
            [nameEl, emailEl, roleEl, classEl, statusEl].forEach(Geo.clearFieldError);
            var ok = true;
            var name = nameEl.value.trim();
            var email = emailEl.value.trim().toLowerCase();
            var chosenRole = roleEl.value;
            var chosenStatus = statusEl.value;
            if (name.length < 2) { Geo.fieldError(nameEl, 'Vui lòng nhập họ tên đầy đủ.'); ok = false; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { Geo.fieldError(emailEl, 'Email chưa đúng định dạng.'); ok = false; }
            if (!chosenRole) { Geo.fieldError(roleEl, 'Vui lòng chọn vai trò.'); ok = false; }
            if (!chosenStatus) { Geo.fieldError(statusEl, 'Vui lòng chọn trạng thái.'); ok = false; }
            if (chosenRole === 'student' && !classEl.value) { Geo.fieldError(classEl, 'Học sinh cần được xếp lớp.'); ok = false; }
            if (!ok) return;

            var btn = modal.querySelector('[form="user-form"]');
            Geo.setBusy(btn, true, 'Đang lưu...');
            GeoAPI.all('users', { includeArchived: true }).then(function (res) {
              var duplicate = res.items.some(function (u) {
                return u.id !== (editing ? row.id : '') && String(u.email).toLowerCase() === email;
              });
              if (duplicate) {
                Geo.setBusy(btn, false);
                Geo.fieldError(emailEl, 'Email này đã được sử dụng cho tài khoản khác.');
                return null;
              }
              var payload = {
                name: name,
                email: email,
                role: chosenRole,
                klass: chosenRole === 'student' ? classEl.value : null,
                status: chosenStatus
              };
              if (editing) return GeoAPI.update('users', row.id, payload);
              return GeoAPI.create('users', Object.assign({ avgScore: null, lastLogin: null }, payload));
            }).then(function (saved) {
              if (!saved) return;
              if (editing && row.id === me.id) GeoAPI.updateSession({ name: saved.name, email: saved.email });
              close();
              Geo.toast(editing ? 'Đã cập nhật tài khoản.' : 'Đã thêm tài khoản mới.');
              table.reload();
            }).catch(function (err) {
              Geo.setBusy(btn, false);
              Geo.toast(err.message, 'error');
            });
          });
        }
      });
    }

    function toggleActive(row) {
      if (row.id === me.id) {
        Geo.toast('Không thể vô hiệu hóa tài khoản đang đăng nhập.', 'error');
        return;
      }
      if (row.status === 'active') {
        Geo.confirm({
          title: 'Vô hiệu hóa tài khoản?',
          message: '“' + row.name + '” sẽ không thể đăng nhập cho tới khi được kích hoạt lại. Bài nộp và điểm số vẫn được giữ nguyên.',
          confirmLabel: 'Vô hiệu hóa',
          danger: true
        }).then(function (yes) {
          if (!yes) return;
          GeoAPI.update('users', row.id, { status: 'inactive' }).then(function () {
            Geo.toast('Đã vô hiệu hóa tài khoản.');
            table.reload();
          }).catch(function (err) { Geo.toast(err.message, 'error'); });
        });
      } else {
        GeoAPI.update('users', row.id, { status: 'active' }).then(function () {
          Geo.toast('Đã kích hoạt tài khoản.');
          table.reload();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      }
    }

    function archiveUser(row) {
      if (row.id === me.id) {
        Geo.toast('Không thể lưu trữ tài khoản đang đăng nhập.', 'error');
        return;
      }
      Geo.confirm({
        title: 'Lưu trữ tài khoản?',
        message: '“' + row.name + '” sẽ bị ẩn khỏi danh sách và không thể đăng nhập. Bài nộp, điểm và nhật ký hoạt động vẫn được giữ để đối soát.',
        confirmLabel: 'Lưu trữ',
        danger: true
      }).then(function (yes) {
        if (!yes) return;
        GeoAPI.archive('users', row.id).then(function () {
          Geo.toast('Đã lưu trữ tài khoản.');
          table.reload();
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      });
    }

    function buildTable() {
      table = Geo.Table({
        root: '#user-table',
        entity: 'users',
        search: '#user-search',
        count: '#user-count',
        pager: '#user-pager',
        searchIn: ['name', 'email'],
        includeArchived: true,
        sort: 'createdAt',
        dir: 'desc',
        caption: 'Danh sách tài khoản của hệ thống',
        filters: [
          { el: '#user-role', key: 'role' },
          { el: '#user-status', key: 'status' },
          { el: '#user-class', key: 'klass' }
        ],
        columns: [
          {
            key: 'select', label: 'Chọn', sortable: false, render: function (u) {
              if (u.status === 'archived' || u.id === me.id) return '<span class="small muted">—</span>';
              return '<input class="row-check" type="checkbox" data-select="' + Geo.esc(u.id) + '" aria-label="Chọn ' + Geo.esc(u.name) + '">';
            }
          },
          {
            key: 'name', label: 'Người dùng', render: function (u) {
              return '<div class="flex"><span class="avatar">' + Geo.esc(Geo.initials(u.name)) + '</span>' +
                '<div><div class="cell-main">' + Geo.esc(u.name) + (u.id === me.id ? ' <span class="small muted">(bạn)</span>' : '') + '</div>' +
                '<div class="cell-sub">' + Geo.esc(u.email) + '</div></div></div>';
            }
          },
          { key: 'role', label: 'Vai trò', render: function (u) { return Geo.roleBadge(u.role); } },
          { key: 'klass', label: 'Lớp', render: function (u) { return Geo.esc(u.klass || '—'); } },
          { key: 'status', label: 'Trạng thái', render: function (u) { return Geo.statusBadge(u.status); } },
          { key: 'lastLogin', label: 'Đăng nhập cuối', render: function (u) { return u.lastLogin ? Geo.dateTime(u.lastLogin) : 'Chưa đăng nhập'; } },
          {
            key: 'actions', label: 'Thao tác', sortable: false, class: 'col-actions', render: function (u) {
              if (u.status === 'archived') return '<span class="small muted">Đã lưu trữ</span>';
              var toggleLabel = u.status === 'active' ? 'Vô hiệu hóa' : 'Kích hoạt';
              var toggleIcon = u.status === 'active' ? 'lock' : 'check';
              return '<div class="table-actions">' +
                '<button class="icon-btn" type="button" data-action="edit" aria-label="Sửa ' + Geo.esc(u.name) + '">' + Geo.icon('pencil', 16) + '</button>' +
                '<button class="icon-btn" type="button" data-action="toggle" aria-label="' + toggleLabel + ' ' + Geo.esc(u.name) + '" title="' + toggleLabel + '">' + Geo.icon(toggleIcon, 16) + '</button>' +
                '<button class="icon-btn" type="button" data-action="archive" aria-label="Lưu trữ ' + Geo.esc(u.name) + '" title="Lưu trữ">' + Geo.icon('archive', 16) + '</button>' +
                '</div>';
            }
          }
        ],
        empty: {
          icon: 'users', title: 'Chưa có tài khoản', text: 'Thêm tài khoản đầu tiên để bắt đầu quản lý lớp học.',
          actionLabel: 'Thêm tài khoản', onAction: function () { openUserForm(null); }
        },
        onAction: function (action, row) {
          if (!row) return;
          if (action === 'edit') openUserForm(row);
          else if (action === 'toggle') toggleActive(row);
          else if (action === 'archive') archiveUser(row);
        },
        onLoad: function () {
          selected = {};
          updateBulkBar();
        }
      });
    }

    function applyBulk() {
      var ids = currentSelection();
      var action = Geo.qs('#bulk-action').value;
      if (!ids.length) return;
      if (!action) {
        Geo.toast('Vui lòng chọn thao tác hàng loạt.', 'warning');
        return;
      }
      var actionLabel = action === 'archive' ? 'lưu trữ' : (action === 'deactivate' ? 'vô hiệu hóa' : 'kích hoạt');
      var message = 'Áp dụng “' + actionLabel + '” cho ' + ids.length + ' tài khoản đã chọn?';
      if (action === 'archive') message += ' Các tài khoản này sẽ bị ẩn khỏi danh sách và không thể đăng nhập; dữ liệu học tập vẫn được giữ.';
      if (action === 'deactivate') message += ' Các tài khoản này sẽ không thể đăng nhập cho tới khi được kích hoạt lại.';

      Geo.confirm({
        title: 'Xác nhận thao tác hàng loạt',
        message: message,
        confirmLabel: 'Áp dụng',
        danger: action !== 'activate'
      }).then(function (yes) {
        if (!yes) return;
        var btn = Geo.qs('#bulk-apply');
        Geo.setBusy(btn, true, 'Đang xử lý...');
        var jobs = ids.map(function (id) {
          if (action === 'archive') return GeoAPI.archive('users', id);
          return GeoAPI.update('users', id, { status: action === 'deactivate' ? 'inactive' : 'active' });
        });
        Promise.all(jobs).then(function () {
          Geo.setBusy(btn, false);
          Geo.qs('#bulk-action').value = '';
          Geo.toast('Đã ' + actionLabel + ' ' + ids.length + ' tài khoản.');
          table.reload();
        }).catch(function (err) {
          Geo.setBusy(btn, false);
          Geo.toast(err.message, 'error');
        });
      });
    }

    buildTable();

    rootEl.addEventListener('change', function (e) {
      var cb = e.target.closest('[data-select]');
      if (!cb) return;
      selected[cb.getAttribute('data-select')] = cb.checked;
      updateBulkBar();
    });

    Geo.qs('#add-user').addEventListener('click', function () { openUserForm(null); });
    Geo.qs('#bulk-apply').addEventListener('click', applyBulk);

    Geo.qsa('[data-demo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-demo');
        if (mode === 'empty') {
          table.showEmpty({ icon: 'users', title: 'Chưa có tài khoản', text: 'Chưa có tài khoản nào trong hệ thống. Đây là trạng thái minh hoạ.' });
          Geo.qs('#bulk-count').textContent = 'Chưa chọn tài khoản nào';
          Geo.qs('#bulk-apply').disabled = true;
        } else if (mode === 'error') {
          table.showError('Không thể tải danh sách tài khoản. Vui lòng thử lại.');
        } else {
          table.reload();
          Geo.toast('Đã tải lại dữ liệu mẫu.', 'success');
        }
      });
    });
  });
})();
