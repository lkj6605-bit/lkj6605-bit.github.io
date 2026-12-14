/* 온고롱 ONGORONG — 공통 스크립트
   1) 모바일 메뉴 열기/닫기  2) 스크롤 시 헤더 보더  3) 현재 페이지 표시(백업용) */
(function () {
  'use strict';

  var body = document.body;
  var head = document.querySelector('.site-head');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  /* --- 모바일 메뉴 --- */
  function setNav(open) {
    body.classList.toggle('nav-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (toggle) toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(!body.classList.contains('nav-open'));
    });

    /* 메뉴 안의 링크를 누르면 닫기 */
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });

    /* ESC 로 닫기 */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('nav-open')) {
        setNav(false);
        toggle.focus();
      }
    });

    /* 화면이 넓어지면 닫기 */
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && body.classList.contains('nav-open')) setNav(false);
    });
  }

  /* --- 헤더 그림자 --- */
  if (head) {
    var onScroll = function () {
      head.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
