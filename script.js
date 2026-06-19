(function () {
  /* ---- year ---- */
  var yEl = document.getElementById('year');
  if (yEl) yEl.textContent = new Date().getFullYear();

  /* ---- progress bar ---- */
  var bar = document.getElementById('progress-bar');
  function updateBar() {
    var scrolled = window.scrollY;
    var total = document.body.scrollHeight - window.innerHeight;
    if (bar && total > 0) bar.style.width = (scrolled / total * 100) + '%';
  }
  window.addEventListener('scroll', updateBar, { passive: true });

  /* ---- header shadow on scroll ---- */
  var hdr = document.getElementById('site-header');
  window.addEventListener('scroll', function () {
    hdr.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  /* ---- mobile nav toggle ---- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var navMenu = document.getElementById('nav-links');
  function setNavOpen(isOpen) {
    if (!hdr || !navToggle) return;
    hdr.classList.toggle('nav-open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  }

  if (navToggle && hdr) {
    navToggle.addEventListener('click', function () {
      setNavOpen(!hdr.classList.contains('nav-open'));
    });
  }

  if (navMenu) {
    navMenu.addEventListener('click', function (event) {
      var target = event.target.closest('a');
      if (target && target.getAttribute('href').charAt(0) === '#') setNavOpen(false);
    });
  }

  window.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') setNavOpen(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080) setNavOpen(false);
  });

  /* ---- theme toggle ---- */
  var themeBtn = document.querySelector('[data-theme-toggle]');
  var root = document.documentElement;
  var currentTheme = 'dark';
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', currentTheme);
    });
  }

  /* ---- 3D card parallax ---- */
  var cards = document.querySelectorAll('.card-3d');
  cards.forEach(function (card) {
    var bounds;
    card.addEventListener('mousemove', function (e) {
      if (!bounds) bounds = card.getBoundingClientRect();
      var x = e.clientX - bounds.left;
      var y = e.clientY - bounds.top;
      var rx = ((y - bounds.height / 2) / bounds.height) * -12;
      var ry = ((x - bounds.width  / 2) / bounds.width)  *  12;
      card.style.transform =
        'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(22px)';
    });
    card.addEventListener('mouseleave', function () {
      bounds = null;
      card.style.transform = '';
    });
  });

  /* ---- skill cards 3D tilt ---- */
  var skillCards = document.querySelectorAll('.skill-card');
  skillCards.forEach(function (card) {
    var b;
    card.addEventListener('mousemove', function (e) {
      if (!b) b = card.getBoundingClientRect();
      var rx = ((e.clientY - b.top  - b.height / 2) / b.height) * -6;
      var ry = ((e.clientX - b.left - b.width  / 2) / b.width)  *  6;
      card.style.transform =
        'translateY(-4px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    });
    card.addEventListener('mouseleave', function () {
      b = null;
      card.style.transform = '';
    });
  });

  /* ---- scroll reveal ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---- active nav section ---- */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  var sectionIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var id = entry.target.getAttribute('id');
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(function (s) { sectionIO.observe(s); });

})();
