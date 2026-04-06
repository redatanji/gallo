/* ============================================================
   PORTFOLIO.JS — Gallo Pubblicità — Pagina Portfolio
   ============================================================ */
(function () {
  'use strict';

  function waitForLibs(cb) {
    var check = setInterval(function () {
      if (
        typeof gsap !== 'undefined' &&
        typeof ScrollTrigger !== 'undefined' &&
        typeof Lenis !== 'undefined'
      ) {
        clearInterval(check);
        cb();
      }
    }, 50);
  }

  waitForLibs(function () {
    init();
  });

  function init() {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    var isDesktop = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    var reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    var mx = window.innerWidth / 2;
    var my = window.innerHeight / 2;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
    });

    /* ========== LENIS ========== */
    var lenis = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.2,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    /* ========== CUSTOM CURSOR ========== */
    var cursorEl = document.getElementById('customCursor');
    var darkSections = document.querySelectorAll('[data-dark-section]');

    if (isDesktop && !reduced && cursorEl) {
      document.body.classList.add('has-custom-cursor');
      var cursorDot = cursorEl.querySelector('.cursor__dot');
      var cursorRing = cursorEl.querySelector('.cursor__ring');
      var cx = mx, cy = my, rx = mx, ry = my;

      function animateCursor() {
        cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
        rx += (mx - rx) * 0.08; ry += (my - ry) * 0.08;
        cursorDot.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
        cursorRing.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
        var underEl = document.elementFromPoint(mx, my);
        var onDark = false;
        if (underEl) darkSections.forEach(function (sec) { if (sec.contains(underEl)) onDark = true; });
        if (onDark) cursorEl.classList.add('is-inverted'); else cursorEl.classList.remove('is-inverted');
        requestAnimationFrame(animateCursor);
      }
      animateCursor();

      document.querySelectorAll('a, button, [data-magnetic], .pf-card').forEach(function (el) {
        el.addEventListener('mouseenter', function () { cursorEl.classList.add('is-hover'); });
        el.addEventListener('mouseleave', function () { cursorEl.classList.remove('is-hover'); });
      });
    }

    /* ========== MAGNETIC ========== */
    if (isDesktop && !reduced) {
      document.querySelectorAll('[data-magnetic]').forEach(function (el) {
        var strength = parseFloat(el.getAttribute('data-strength')) || 0.3;
        el.addEventListener('mousemove', function (e) {
          var rect = el.getBoundingClientRect();
          gsap.to(el, { x: (e.clientX - rect.left - rect.width / 2) * strength, y: (e.clientY - rect.top - rect.height / 2) * strength, duration: 0.4, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', function () {
          gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' });
        });
      });
    }

    /* ========== HERO ENTRANCE ========== */
    var heroTitle = document.querySelector('.pf-hero__title');
    var heroSub = document.querySelector('.pf-hero__subtitle');
    var heroLabel = document.querySelector('.pf-hero .section-label');
    var heroTL = gsap.timeline({ delay: 0.2 });
    if (heroLabel) heroTL.fromTo(heroLabel, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
    if (heroTitle) heroTL.fromTo(heroTitle, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.3');
    if (heroSub) heroTL.fromTo(heroSub, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, '-=0.4');

    /* ========== CARD REVEAL ========== */
    var allCards = document.querySelectorAll('.pf-card');
    allCards.forEach(function (card) {
      gsap.set(card, { opacity: 0, y: 40 });
      ScrollTrigger.create({
        trigger: card,
        start: 'top 92%',
        once: true,
        onEnter: function () {
          gsap.to(card, {
            opacity: 1, y: 0, duration: 0.7, ease: 'power3.out',
            onComplete: function () {
              card.classList.add('is-visible');
              gsap.set(card, { clearProps: 'opacity,y,transform' });
            }
          });
        }
      });
    });

    /* ========== CTA REVEAL ========== */
    var ctaTitle = document.querySelector('.pf-cta__title');
    var ctaText = document.querySelector('.pf-cta__text');
    var ctaBtn = document.querySelector('.pf-cta .btn');
    [ctaTitle, ctaText, ctaBtn].forEach(function (el) {
      if (!el) return;
      gsap.set(el, { opacity: 0, y: 30 });
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: function () {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
            onComplete: function () { el.classList.add('is-visible'); gsap.set(el, { clearProps: 'opacity,y,transform' }); }
          });
        }
      });
    });

    /* ========== FILTER ========== */
    var filterBtns = document.querySelectorAll('.pf-filters__btn');
    var cards = document.querySelectorAll('.pf-card');

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');

        /* Update active button */
        filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');

        /* Filter cards */
        cards.forEach(function (card) {
          var cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.classList.remove('is-hidden');
            card.style.position = '';
            card.style.visibility = '';
            gsap.to(card, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' });
          } else {
            gsap.to(card, {
              opacity: 0, scale: 0.95, duration: 0.3, ease: 'power2.in',
              onComplete: function () { card.classList.add('is-hidden'); }
            });
          }
        });

        /* Refresh scroll after filter change */
        setTimeout(function () { ScrollTrigger.refresh(); }, 500);
      });
    });

                /* ========== PROJECT HOVER IMAGE ========== */
    var projectHoverImg = document.getElementById('projectHoverImg');
    var projectHoverInner = projectHoverImg ? projectHoverImg.querySelector('.project-hover-img__inner') : null;
    if (isDesktop && projectHoverImg && projectHoverInner) {
      var hoverActive = false;
      var targetX = 0;
      var targetY = 0;
      var currentX = 0;
      var currentY = 0;
      var firstMove = true;

      function positionHoverImg() {
        projectHoverImg.style.left = currentX + 'px';
        projectHoverImg.style.top = currentY + 'px';
      }

      cards.forEach(function (card) {
        card.addEventListener('mousemove', function (e) {
          targetX = e.clientX + 20;
          targetY = e.clientY - 110;

          if (!hoverActive) {
            /* First entry — set gradient and show */
            var gradient = card.getAttribute('data-img-gradient') || 'linear-gradient(135deg,#D4E7DB,#A8CFBA)';
            projectHoverInner.style.background = gradient;

            /* Snap to cursor position immediately */
            currentX = targetX;
            currentY = targetY;
            positionHoverImg();

            /* Now make visible and fade in */
            projectHoverImg.classList.add('is-visible');
            gsap.fromTo(projectHoverImg, { opacity: 0 }, { opacity: 1, duration: 0.3, overwrite: true });

            hoverActive = true;
          }
        });

        card.addEventListener('mouseleave', function () {
          hoverActive = false;
          gsap.to(projectHoverImg, {
            opacity: 0,
            duration: 0.2,
            overwrite: true,
            onComplete: function () {
              projectHoverImg.classList.remove('is-visible');
            }
          });
        });
      });

      function smoothHoverFollow() {
        if (hoverActive) {
          currentX += (targetX - currentX) * 0.12;
          currentY += (targetY - currentY) * 0.12;
          positionHoverImg();
        }
        requestAnimationFrame(smoothHoverFollow);
      }
      smoothHoverFollow();
    }





    /* ========== NAV PROGRESS ========== */
    var navProgressFill = document.getElementById('navProgressFill');
    if (navProgressFill) {
      window.addEventListener('scroll', function () {
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        navProgressFill.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
      });
    }

    /* ========== FOOTER TOP ========== */
    var footerTopBtn = document.getElementById('footerTopBtn');
    if (footerTopBtn) {
      footerTopBtn.addEventListener('click', function () {
        gsap.to(window, { duration: 1.5, scrollTo: 0, ease: 'power3.inOut' });
      });
    }

    /* ========== MOBILE MENU ========== */
    var navBurger = document.getElementById('navBurger');
    var mobileMenu = document.getElementById('mobileMenu');
    if (navBurger && mobileMenu) {
      navBurger.addEventListener('click', function () {
        var isOpen = mobileMenu.classList.contains('is-open');
        if (isOpen) {
          mobileMenu.classList.remove('is-open'); navBurger.classList.remove('is-active');
          document.body.classList.remove('menu-open');
          if (lenis) lenis.start();
        } else {
          mobileMenu.classList.add('is-open'); navBurger.classList.add('is-active');
          document.body.classList.add('menu-open');
          if (lenis) lenis.stop();
        }
      });
    }

  } /* end init */
})();
