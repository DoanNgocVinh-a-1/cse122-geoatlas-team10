/* student-quiz.js — mỗi lượt bốc ngẫu nhiên 10 câu từ kho 160 câu: đủ 8 chủ đề,
   ưu tiên câu chưa làm, không lặp trong lượt và hạn chế lặp giữa các lượt */
(function () {
  'use strict';

  var QUIZ_SIZE = 10;

  document.addEventListener('DOMContentLoaded', function () {
    var shell = Geo.qs('#quiz-shell');
    if (!shell) return;
    var student = GeoAPI.currentUser() || { id: 'u4' };
    var pool = [], questions = [], lessons = [], regions = [];
    var state = { index: 0, answers: [], answered: false, finished: false, saving: false };
    var pendingResult = null;

    function shuffle(list) {
      var arr = list.slice();
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    }

    function seenKey() { return 'geoatlas.quiz.seen.' + student.id; }

    function shuffleOptions(q) {
      var order = shuffle(q.options.map(function (_, i) { return i; }));
      return {
        id: q.id, lessonId: q.lessonId, regionId: q.regionId, text: q.text,
        options: order.map(function (i) { return q.options[i]; }),
        answer: order.indexOf(q.answer),
        explain: q.explain, imageKey: q.imageKey
      };
    }

    function loadSeen() {
      try {
        var ids = JSON.parse(window.localStorage.getItem(seenKey()) || '[]');
        return Array.isArray(ids) ? ids : [];
      } catch (e) { return []; }
    }

    function saveSeen(ids) {
      try { window.localStorage.setItem(seenKey(), JSON.stringify(ids)); } catch (e) { /* file:// có thể chặn */ }
    }

    // Bốc đều theo vùng (mỗi chủ đề ít nhất một câu), ưu tiên câu chưa làm
    function pickQuestions(all) {
      var size = Math.min(QUIZ_SIZE, all.length);
      if (!size) return [];
      var seen = loadSeen().filter(function (id) {
        return all.some(function (q) { return q.id === id; });
      });
      var fresh = all.filter(function (q) { return seen.indexOf(q.id) === -1; });
      if (fresh.length < size) { seen = []; fresh = all.slice(); }

      var groups = {};
      fresh.forEach(function (q) {
        var key = q.regionId || 'other';
        (groups[key] = groups[key] || []).push(q);
      });
      var keys = shuffle(Object.keys(groups));
      keys.forEach(function (k) { groups[k] = shuffle(groups[k]); });

      var picked = [];
      var round = 0;
      while (picked.length < size) {
        var added = false;
        for (var i = 0; i < keys.length && picked.length < size; i++) {
          if (round < groups[keys[i]].length) { picked.push(groups[keys[i]][round]); added = true; }
        }
        if (!added) break;
        round += 1;
      }
      shuffle(fresh).forEach(function (q) {
        if (picked.length < size && picked.indexOf(q) === -1) picked.push(q);
      });

      picked = shuffle(picked).map(shuffleOptions);
      saveSeen(seen.concat(picked.map(function (q) { return q.id; })));
      return picked;
    }

    function lessonOf(id) { return lessons.filter(function (l) { return l.id === id; })[0]; }
    function regionOf(id) { return regions.filter(function (r) { return r.id === id; })[0]; }
    function regionOfQuestion(q) {
      if (q.regionId) return regionOf(q.regionId);
      var lesson = lessonOf(q.lessonId);
      return lesson ? regionOf(lesson.regionId) : null;
    }
    function current() { return questions[state.index]; }
    function correctCount() {
      return state.answers.filter(function (a) { return a.correct; }).length;
    }

    function renderLoading() {
      shell.setAttribute('aria-busy', 'true');
      shell.innerHTML = '<div class="card"><div class="skeleton">' +
        '<div class="skeleton-line"></div><div class="skeleton-line" style="height:120px"></div>' +
        '<div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div></div>';
    }

    function renderQuestion() {
      var q = current();
      var lesson = lessonOf(q.lessonId);
      var region = regionOfQuestion(q);
      var topic = lesson ? lesson.title : (region ? region.name : 'Ôn tập');
      var last = state.index === questions.length - 1;
      var progress = Math.round(((state.index + (state.answered ? 1 : 0)) / questions.length) * 100);
      var options = q.options.map(function (opt, idx) {
        return '<button class="option-btn" type="button" data-option="' + idx + '">' +
          '<span class="option-letter">' + String.fromCharCode(65 + idx) + '</span><span>' + Geo.esc(opt) + '</span></button>';
      }).join('');

      shell.innerHTML = '<div class="quiz-top"><span class="small muted">Câu ' + (state.index + 1) + ' / ' + questions.length + '</span>' +
        '<span class="small muted">' + Geo.esc(topic) + '</span></div>' +
        '<div class="progress mb-4" role="progressbar" aria-valuenow="' + progress + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + progress + '%"></span></div>' +
        '<article class="quiz-card">' +
        '<div class="quiz-image">' + GeoMapSVG.image(q.imageKey) + '</div>' +
        '<h2 class="quiz-question">' + Geo.esc(q.text) + '</h2>' +
        '<div role="group" aria-label="Chọn đáp án">' + options + '</div>' +
        '<div id="quiz-explain"></div>' +
        '<div class="between mt-4"><span class="small muted">' + (region ? 'Vùng liên quan: ' + Geo.esc(region.name) : '') + '</span>' +
        '<button class="btn btn--primary" type="button" data-next ' + (state.answered ? '' : 'disabled') + '>' +
        (last ? 'Xem kết quả' : 'Câu tiếp theo') + '</button></div>' +
        '</article>';
      shell.removeAttribute('aria-busy');
    }

    function answer(index) {
      if (state.answered) return;
      var q = current();
      var correct = index === q.answer;
      state.answered = true;
      state.answers.push({ questionId: q.id, selected: index, correct: correct });
      var region = regionOfQuestion(q);
      var buttons = Geo.qsa('.option-btn', shell);
      buttons.forEach(function (btn, idx) {
        btn.disabled = true;
        if (idx === q.answer) btn.classList.add('is-correct');
        else if (idx === index) btn.classList.add('is-wrong');
      });
      Geo.qs('#quiz-explain', shell).innerHTML = '<div class="quiz-explain" role="status">' +
        '<strong>' + (correct ? 'Chính xác' : 'Chưa đúng') + '</strong>' +
        '<p>' + Geo.esc(q.explain) + '</p>' +
        (region ? '<p class="mt-2">Liên hệ vùng <a href="student-map.html?region=' + encodeURIComponent(region.id) + '">' + Geo.esc(region.name) + '</a>.</p>' : '') +
        '</div>';
      var nextBtn = Geo.qs('[data-next]', shell);
      if (nextBtn) nextBtn.disabled = false;
      var bar = Geo.qs('.progress > span', shell);
      var track = Geo.qs('.progress', shell);
      var pct = Math.round(((state.index + 1) / questions.length) * 100);
      if (bar) bar.style.width = pct + '%';
      if (track) track.setAttribute('aria-valuenow', String(pct));
    }

    function renderResult(saved) {
      var total = questions.length;
      var score = correctCount();
      var point = total ? score / total * 10 : 0;
      shell.setAttribute('aria-busy', 'false');
      shell.innerHTML = '<div class="card quiz-result">' +
        '<span class="empty-icon" style="color:var(--primary)">' + Geo.icon('award', 48) + '</span>' +
        '<h2 class="section-title">Kết quả quiz</h2>' +
        '<div class="result-score">' + Geo.num(score) + '/' + Geo.num(total) + '</div>' +
        '<p class="muted">Tương đương ' + Geo.num(point, 1) + ' điểm · ' + Geo.dateTime(new Date().toISOString()) + '</p>' +
        '<div class="progress" style="width:min(100%, 320px)"><span style="width:' + Math.round(point * 10) + '%"></span></div>' +
        (saved ? '<span class="badge badge--success">Đã lưu kết quả</span>'
          : '<span class="badge badge--warning">Chưa lưu được kết quả</span>' +
            '<button class="btn btn--secondary btn--sm" type="button" data-retry-save>Lưu lại</button>') +
        '<div class="flex flex-wrap mt-4" style="justify-content:center">' +
        '<button class="btn btn--primary" type="button" data-restart>Làm lại</button>' +
        '<a class="btn" href="student-dashboard.html">Về bảng điều khiển</a>' +
        '<a class="btn" href="student-map.html">Xem bản đồ</a>' +
        '</div></div>';
    }

    function saveResult() {
      var total = questions.length;
      if (!total) return;
      pendingResult = { studentId: student.id, score: correctCount(), total: total, at: new Date().toISOString() };
      state.saving = true;
      GeoAPI.create('quizResults', pendingResult).then(function () {
        state.saving = false;
        pendingResult = null;
        Geo.toast('Đã lưu kết quả quiz.');
        renderResult(true);
      }).catch(function (err) {
        state.saving = false;
        Geo.toast(err.message, 'error');
        renderResult(false);
      });
    }

    function finish() {
      state.finished = true;
      shell.setAttribute('aria-busy', 'true');
      shell.innerHTML = '<div class="card"><div class="skeleton"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div></div>';
      saveResult();
    }

    function restart() {
      state = { index: 0, answers: [], answered: false, finished: false, saving: false };
      pendingResult = null;
      questions = pickQuestions(pool);
      renderQuestion();
    }

    shell.addEventListener('click', function (e) {
      var option = e.target.closest('[data-option]');
      if (option) {
        answer(Number(option.getAttribute('data-option')));
        return;
      }
      if (e.target.closest('[data-next]')) {
        if (!state.answered) return;
        if (state.index === questions.length - 1) finish();
        else {
          state.index += 1;
          state.answered = false;
          renderQuestion();
        }
        return;
      }
      if (e.target.closest('[data-restart]')) { restart(); return; }
      if (e.target.closest('[data-retry-save]')) {
        if (!pendingResult) return;
        GeoAPI.create('quizResults', pendingResult).then(function () {
          pendingResult = null;
          Geo.toast('Đã lưu kết quả quiz.');
          renderResult(true);
        }).catch(function (err) { Geo.toast(err.message, 'error'); });
      }
    });

    function load() {
      renderLoading();
      Promise.all([
        GeoAPI.all('quizQuestions', { sort: 'id', dir: 'asc' }),
        GeoAPI.all('lessons'),
        GeoAPI.all('regions')
      ]).then(function (res) {
        pool = res[0].items;
        lessons = res[1].items;
        regions = res[2].items;
        if (!pool.length) {
          shell.removeAttribute('aria-busy');
          shell.innerHTML = Geo.emptyHTML({ icon: 'quiz', title: 'Chưa có câu hỏi', text: 'Giáo viên chưa xuất bản câu hỏi nào.', actionLabel: 'Về bảng điều khiển', href: 'student-dashboard.html' });
          return;
        }
        questions = pickQuestions(pool);
        state = { index: 0, answers: [], answered: false, finished: false, saving: false };
        renderQuestion();
      }).catch(function (err) {
        shell.removeAttribute('aria-busy');
        shell.innerHTML = Geo.errorHTML(err.message);
        var retry = shell.querySelector('[data-retry]');
        if (retry) retry.addEventListener('click', load);
      });
    }

    load();
  });
})();
