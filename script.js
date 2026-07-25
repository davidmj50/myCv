(function () {
  /* ---- year ---- */
  var yEl = document.getElementById('year');
  if (yEl) yEl.textContent = new Date().getFullYear();

  /* ---- scroll state: progress bar + header shadow ---- */
  var bar = document.getElementById('progress-bar');
  var hdr = document.getElementById('site-header');
  var scrollTicking = false;

  function updateScrollState() {
    var scrolled = window.scrollY;
    var total = document.body.scrollHeight - window.innerHeight;
    if (bar && total > 0) {
      bar.style.transform = 'scaleX(' + Math.min(scrolled / total, 1) + ')';
    }
    if (hdr) hdr.classList.toggle('scrolled', scrolled > 10);
    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollState);
    }
  }, { passive: true });
  updateScrollState();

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

  /* ---- contact form ---- */
  var contactForm = document.querySelector('form[name="contact"]');
  var formStatus = document.querySelector('[data-form-status]');
  function setFormStatus(message, state) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.dataset.state = state || '';
  }

  function encodeFormData(form) {
    return new URLSearchParams(new FormData(form)).toString();
  }

  function openMailFallback(form) {
    var data = new FormData(form);
    var name = data.get('name') || '';
    var email = data.get('email') || '';
    var message = data.get('message') || '';
    var subject = encodeURIComponent('Contacto desde portafolio - ' + name);
    var body = encodeURIComponent(
      'Nombre: ' + name + '\n' +
      'Correo: ' + email + '\n\n' +
      'Mensaje:\n' + message
    );
    window.location.href = 'mailto:davidmj950@gmail.com?subject=' + subject + '&body=' + body;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      var submitBtn = contactForm.querySelector('[type="submit"]');
      var canPost = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      if (submitBtn) submitBtn.disabled = true;
      setFormStatus('Enviando mensaje...', 'loading');

      if (!canPost) {
        openMailFallback(contactForm);
        setFormStatus('Se abrió tu cliente de correo para completar el envío.', 'success');
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encodeFormData(contactForm)
      })
        .then(function (response) {
          if (!response.ok) throw new Error('No se pudo enviar el formulario.');
          contactForm.reset();
          setFormStatus('Mensaje enviado. Te responderé pronto.', 'success');
        })
        .catch(function () {
          openMailFallback(contactForm);
          setFormStatus('No se pudo enviar desde el sitio; se abrió tu cliente de correo.', 'error');
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  var canUseHoverEffects = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (canUseHoverEffects) {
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
  }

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
