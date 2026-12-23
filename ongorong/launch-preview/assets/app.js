/* 온고롱 마유 리페어 크림 출시 전 검수 페이지 — 탭 · 복사 · 트래커 */
(function () {
  'use strict';

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab[role="tab"]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel[role="tabpanel"]'));
  var tabRegion = document.getElementById('tab-region');
  var showAllBtn = document.getElementById('toggle-all');
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  function tabExists(id) {
    return tabs.some(function (t) { return t.dataset.tab === id; });
  }

  function tabFromHash() {
    var id = (location.hash || '').replace('#', '');
    if (tabExists(id)) return id;
    return tabs.length ? tabs[0].dataset.tab : '';
  }

  function setToggleLabel(open) {
    if (!showAllBtn) return;
    showAllBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    showAllBtn.textContent = open ? '탭으로 보기' : '전체 펼치기';
  }

  function activate(id, opts) {
    opts = opts || {};
    if (!tabExists(id)) return;

    if (document.body.classList.contains('all-open')) {
      document.body.classList.remove('all-open');
      setToggleLabel(false);
    }

    tabs.forEach(function (t) {
      var on = t.dataset.tab === id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) { p.hidden = (p.dataset.tab !== id); });

    if (opts.history !== false) {
      try { history.replaceState(null, '', '#' + id); }
      catch (e) { location.hash = id; }
    }
    if (opts.scroll !== false) {
      var panel = document.querySelector('.panel[data-tab="' + id + '"]');
      var el = panel || tabRegion;
      if (el) {
        var top = el.getBoundingClientRect().top + window.pageYOffset - 118;
        window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      }
    }
  }

  function setAllOpen(open) {
    document.body.classList.toggle('all-open', open);
    setToggleLabel(open);
    if (open) {
      panels.forEach(function (p) { p.hidden = false; });
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', 'false');
        t.tabIndex = -1;
      });
    } else {
      activate(tabFromHash(), { history: false, scroll: false });
    }
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { activate(t.dataset.tab); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var i = tabs.indexOf(t);
      var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[n].focus();
      activate(tabs[n].dataset.tab, { scroll: false });
    });
  });

  if (showAllBtn) {
    showAllBtn.addEventListener('click', function () {
      setAllOpen(!document.body.classList.contains('all-open'));
    });
  }

  window.addEventListener('hashchange', function () {
    if (!document.body.classList.contains('all-open')) {
      activate(tabFromHash(), { history: false, scroll: true });
    }
  });

  /* 내부 앵커(#issues 등)는 해시를 바꾸지 않고 부드럽게 이동 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    if (tabExists(id)) {
      e.preventDefault();
      activate(id);
      return;
    }
    var target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  /* ---------- 복사 ---------- */
  function textOf(el) {
    if (!el) return '';
    var rendered = el.offsetParent !== null || (el.getClientRects && el.getClientRects().length > 0);
    var t = rendered ? el.innerText : el.textContent;
    return String(t || '')
      .replace(/\r\n/g, '\n')
      .replace(/^\s*\n+/, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\s+$/, '');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); resolve(); }
      catch (err) { reject(err); }
      document.body.removeChild(ta);
    });
  }

  function flashCopied(btn) {
    var label = btn.querySelector('.copy-label') || btn;
    if (!btn.dataset.origLabel) btn.dataset.origLabel = label.textContent;
    btn.classList.add('is-copied');
    label.textContent = '복사됨 ✓';
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      label.textContent = btn.dataset.origLabel;
    }, 1800);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.copy-btn') : null;
    if (!btn) return;
    e.preventDefault();

    var text = '';
    if (btn.dataset.copyAll) {
      var panel = btn.closest('.panel');
      if (panel) {
        var parts = [];
        Array.prototype.forEach.call(panel.querySelectorAll('.copy-src, .copy-body'), function (el) {
          var txt = textOf(el);
          if (txt) parts.push(txt);
        });
        text = parts.join('\n\n────────────────\n\n');
      }
    } else if (btn.dataset.copy) {
      text = textOf(document.getElementById(btn.dataset.copy));
    }

    if (!text) {
      showToast('복사할 내용이 없습니다.');
      return;
    }

    copyText(text).then(function () {
      flashCopied(btn);
      showToast('클립보드에 복사되었습니다 ✓');
    }).catch(function () {
      showToast('복사에 실패했습니다. 내용을 길게 눌러 선택해 주세요.');
    });
  });

  /* ---------- 4주 트래커 체크 (localStorage) ---------- */
  var KEY = 'ongorong-launch-preview-tracker-v1';
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; }
  catch (e) { state = {}; }

  var boxes = Array.prototype.slice.call(document.querySelectorAll('input[data-track]'));
  boxes.forEach(function (box) {
    var id = box.dataset.track;
    box.checked = !!state[id];
    box.addEventListener('change', function () {
      state[id] = box.checked;
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { /* 저장 불가 환경은 무시 */ }
    });
  });

  var reset = document.getElementById('track-reset');
  if (reset) {
    reset.addEventListener('click', function () {
      state = {};
      boxes.forEach(function (b) { b.checked = false; });
      try { localStorage.removeItem(KEY); } catch (e) { /* noop */ }
      showToast('진행 체크를 초기화했습니다.');
    });
  }

  /* 초기 탭 */
  activate(tabFromHash(), { history: false, scroll: false });
})();
