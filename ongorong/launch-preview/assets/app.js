/* 온고롱 마유 리페어 크림 출시 전 검수 페이지 v3 — 복사 · 상단 앵커 표시 */
(function () {
  'use strict';

  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  function textOf(el) {
    if (!el) return '';
    return String(el.textContent || '')
      .replace(/\r\n/g, '\n')
      .replace(/^\s*\n+/, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\s+$/, '');
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return fallbackCopy(text);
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
    }, 1700);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.copy-btn') : null;
    if (!btn) return;
    e.preventDefault();

    var id = btn.getAttribute('data-copy');
    var text = id ? textOf(document.getElementById(id)) : '';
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

  /* ---------- 상단 앵커 바 현재 섹션 표시 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = navLinks.map(function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);
  var ticking = false;

  function updateActive() {
    ticking = false;
    var y = window.pageYOffset + 92;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= y) current = sections[i];
    }
    navLinks.forEach(function (a) {
      var on = current && a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('is-active', !!on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateActive);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', onScroll);
  updateActive();
})();
