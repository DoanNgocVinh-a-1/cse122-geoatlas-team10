/* api.js — mock API Promise + setTimeout, lưu localStorage (window.GeoAPI) */
(function () {
  'use strict';

  var DB_KEY = 'geoatlas.db.v1';
  var SESSION_KEY = 'geoatlas.session';
  var DB_VERSION = 17;
  var ID_PREFIX = {
    users: 'u', regions: 'r', places: 'p', mapLayers: 'ly', layerData: 'ld',
    lessons: 'l', quizQuestions: 'q', quizResults: 'qr', assignments: 'a',
    submissions: 's', notifications: 'n', activity: 'ac'
  };
  var state = null;
  var failNext = false;

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function normalize(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function seed() {
    var base = clone(window.GEO_DB);
    base.version = DB_VERSION;
    return base;
  }

  function persist() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(state));
    } catch (err) {
      /* trình duyệt chặn lưu trữ: bỏ qua, dữ liệu chỉ tồn tại trong phiên */
    }
  }

  function load() {
    if (state) return state;
    var raw = null;
    try { raw = localStorage.getItem(DB_KEY); } catch (err) { raw = null; }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === DB_VERSION && parsed.users) {
          state = parsed;
          return state;
        }
      } catch (err) { /* dữ liệu hỏng → tạo lại */ }
    }
    state = seed();
    persist();
    return state;
  }

  function request(fn, opts) {
    opts = opts || {};
    var wait = opts.slow ? 900 : 300 + Math.round(Math.random() * 200);
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (failNext) {
          failNext = false;
          reject(new Error('Không thể kết nối máy chủ. Vui lòng thử lại.'));
          return;
        }
        try { resolve(fn()); } catch (err) { reject(err); }
      }, wait);
    });
  }

  function table(entity) {
    var db = load();
    if (!Array.isArray(db[entity])) {
      throw new Error('Bảng dữ liệu không tồn tại: ' + entity);
    }
    return db[entity];
  }

  function matches(row, where) {
    if (!where) return true;
    return Object.keys(where).every(function (key) {
      var expected = where[key];
      var actual = row[key];
      if (Array.isArray(expected)) {
        return expected.indexOf(actual) !== -1;
      }
      if (typeof expected === 'function') return expected(actual, row);
      return actual === expected;
    });
  }

  function compare(a, b, field, dir) {
    var va = a[field];
    var vb = b[field];
    if (va === null || va === undefined) va = '';
    if (vb === null || vb === undefined) vb = '';
    var result;
    if (typeof va === 'number' && typeof vb === 'number') {
      result = va - vb;
    } else {
      result = String(va).localeCompare(String(vb), 'vi', { numeric: true });
    }
    return dir === 'desc' ? -result : result;
  }

  function newId(entity) {
    var prefix = ID_PREFIX[entity] || 'x';
    var max = 0;
    table(entity).forEach(function (row) {
      var num = parseInt(String(row.id).replace(/^[a-z]+/, ''), 10);
      if (!isNaN(num) && num > max) max = num;
    });
    return prefix + (max + 1);
  }

  function nowISO() { return new Date().toISOString(); }

  function readSession() {
    try {
      var raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) { return null; }
  }

  function writeSession(value) {
    try {
      if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (err) { /* bỏ qua */ }
  }

  var GeoAPI = {
    normalize: normalize,

    list: function (entity, opts) {
      opts = opts || {};
      return request(function () {
        var rows = table(entity).filter(function (row) {
          if (opts.includeArchived !== true) {
            if (row.status === 'archived' && !(opts.where && opts.where.status === 'archived')) return false;
          }
          if (opts.where && !matches(row, opts.where)) return false;
          if (opts.search) {
            var fields = opts.searchIn || ['name', 'title'];
            var needle = normalize(opts.search);
            var hit = fields.some(function (field) {
              return normalize(row[field]).indexOf(needle) !== -1;
            });
            if (!hit) return false;
          }
          return true;
        });
        var sortField = opts.sort || 'id';
        var dir = opts.dir === 'desc' ? 'desc' : 'asc';
        rows.sort(function (a, b) { return compare(a, b, sortField, dir); });
        var total = rows.length;
        var perPage = opts.perPage || 8;
        var pages = Math.max(1, Math.ceil(total / perPage));
        var page = Math.min(Math.max(1, opts.page || 1), pages);
        var start = (page - 1) * perPage;
        return {
          entity: entity, items: rows.slice(start, start + perPage),
          total: total, page: page, perPage: perPage, pages: pages
        };
      }, opts);
    },

    all: function (entity, opts) {
      opts = opts || {};
      return GeoAPI.list(entity, Object.assign({}, opts, { perPage: 10000, page: 1 }));
    },

    get: function (entity, id) {
      return request(function () {
        var found = table(entity).find(function (row) { return row.id === id; });
        if (!found) throw new Error('Không tìm thấy bản ghi ' + id + '.');
        return found;
      });
    },

    create: function (entity, data, opts) {
      return request(function () {
        var rows = table(entity);
        var record = Object.assign({}, data);
        record.id = record.id || newId(entity);
        record.createdAt = record.createdAt || nowISO();
        record.updatedAt = record.updatedAt || record.createdAt;
        rows.push(record);
        persist();
        return record;
      }, opts);
    },

    update: function (entity, id, patch, opts) {
      return request(function () {
        var found = table(entity).find(function (row) { return row.id === id; });
        if (!found) throw new Error('Không tìm thấy bản ghi ' + id + '.');
        Object.assign(found, patch, { updatedAt: nowISO() });
        persist();
        return found;
      }, opts);
    },

    archive: function (entity, id, opts) {
      return request(function () {
        var found = table(entity).find(function (row) { return row.id === id; });
        if (!found) throw new Error('Không tìm thấy bản ghi ' + id + '.');
        found.status = 'archived';
        found.updatedAt = nowISO();
        persist();
        return found;
      }, opts);
    },

    count: function (entity, where) {
      return request(function () {
        return table(entity).filter(function (row) {
          if (row.status === 'archived') return false;
          return matches(row, where || {});
        }).length;
      });
    },

    reset: function () {
      return request(function () {
        state = seed();
        persist();
        return true;
      });
    },

    save: function () {
      load();
      persist();
      return true;
    },

    failOnce: function () { failNext = true; return true; },

    getConfig: function () {
      return request(function () { return clone(load().config); });
    },

    saveConfig: function (patch) {
      return request(function () {
        var db = load();
        Object.assign(db.config, patch, { updatedAt: nowISO() });
        persist();
        return clone(db.config);
      });
    },

    login: function (email, password) {
      return request(function () {
        var db = load();
        var mail = String(email || '').trim().toLowerCase();
        var found = db.users.find(function (user) { return String(user.email).toLowerCase() === mail; });
        if (!found || password !== (found.password || '123456')) {
          throw new Error('Email hoặc mật khẩu không đúng.');
        }
        if (found.status !== 'active') {
          throw new Error('Tài khoản đã bị vô hiệu hóa. Liên hệ quản trị viên.');
        }
        var session = { userId: found.id, role: found.role, name: found.name, email: found.email, at: nowISO() };
        writeSession(session);
        found.lastLogin = nowISO();
        persist();
        return session;
      });
    },

    logout: function () {
      writeSession(null);
      return true;
    },

    updateSession: function (patch) {
      var session = readSession();
      if (!session) return null;
      var next = Object.assign({}, session, patch || {});
      writeSession(next);
      return next;
    },

    changePassword: function (userId, currentPassword, nextPassword) {
      return request(function () {
        var found = table('users').find(function (row) { return row.id === userId; });
        if (!found) throw new Error('Không tìm thấy tài khoản.');
        if (currentPassword !== (found.password || '123456')) {
          throw new Error('Mật khẩu hiện tại không đúng.');
        }
        if (String(nextPassword || '').length < 6) {
          throw new Error('Mật khẩu mới cần ít nhất 6 ký tự.');
        }
        found.password = nextPassword;
        found.updatedAt = nowISO();
        persist();
        return true;
      });
    },

    session: function () { return readSession(); },

    currentUser: function () {
      var session = readSession();
      if (!session) return null;
      return load().users.find(function (user) { return user.id === session.userId; }) || null;
    },

    requireRole: function (role) {
      var session = readSession();
      return !!(session && (session.role === role || session.role === 'admin'));
    }
  };

  window.GeoAPI = GeoAPI;
})();
