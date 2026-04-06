/* ============================================================
   MAIN.JS — Gallo Pubblicità — Fix definitivo visibilità
   ============================================================ */
(function () {
  'use strict';

  function waitForLibs(cb) {
    var check = setInterval(function () {
      if (
        typeof THREE !== 'undefined' &&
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

    var isMobile = window.innerWidth < 768;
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
        easing: function (t) {
          return Math.min(1, 1.001 - Math.pow(2, -10 * t));
        },
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    /* ========== HELPER: safe reveal ========== 
       Instead of relying on CSS opacity:0 + GSAP animation,
       we use gsap.set() to hide elements ONLY via inline styles,
       then animate them, then add a CSS class as permanent guarantee.
    */
    function hideForReveal(elements) {
      gsap.set(elements, { opacity: 0, y: 40 });
    }

    function hideForRevealSmall(elements) {
      gsap.set(elements, { opacity: 0, y: 20 });
    }

    function revealOnScroll(elements, options) {
      var defaults = {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0,
        delay: 0
      };
      var opts = {};
      for (var k in defaults) opts[k] = defaults[k];
      if (options) {
        for (var j in options) opts[j] = options[j];
      }

      /* Convert NodeList or single element to array */
      var els = [];
      if (elements.length !== undefined) {
        for (var i = 0; i < elements.length; i++) els.push(elements[i]);
      } else {
        els.push(elements);
      }

      els.forEach(function (el, idx) {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 92%',
          once: true,
          onEnter: function () {
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: opts.duration,
              ease: opts.ease,
              delay: opts.delay + (idx * opts.stagger),
              onComplete: function () {
                el.classList.add('is-visible');
                gsap.set(el, { clearProps: 'opacity,y,transform' });
              }
            });
          }
        });
      });
    }

    /* ========== LOADER ========== */
    var loader = document.getElementById('loader');
    var loaderCounter = document.getElementById('loaderCounter');
    var loaderCurtainTop = document.getElementById('loaderCurtainTop');
    var loaderCurtainBot = document.getElementById('loaderCurtainBot');

    if (loader) {
      var loaderObj = { val: 0 };
      gsap.to(loaderObj, {
        val: 100,
        duration: 2.5,
        ease: 'power2.inOut',
        onUpdate: function () {
          if (loaderCounter) loaderCounter.textContent = Math.round(loaderObj.val);
        },
        onComplete: function () {
          var tl = gsap.timeline({
            onComplete: function () {
              loader.style.display = 'none';
              runHeroIntro();
              initScrollAnimations();
              ScrollTrigger.refresh();
            }
          });
          tl.to(loaderCounter, { opacity: 0, y: -20, duration: 0.4 });
          tl.to('.loader__label', { opacity: 0, y: -10, duration: 0.3 }, '-=0.2');
          tl.to(loaderCurtainTop, { yPercent: -100, duration: 1, ease: 'power3.inOut' }, '-=0.1');
          tl.to(loaderCurtainBot, { yPercent: 100, duration: 1, ease: 'power3.inOut' }, '<');
        }
      });
    } else {
      runHeroIntro();
      initScrollAnimations();
    }

    /* ========== CUSTOM CURSOR ========== */
    var cursorEl = document.getElementById('customCursor');
    var darkSections = document.querySelectorAll('[data-dark-section]');

    if (isDesktop && !reduced && cursorEl) {
      document.body.classList.add('has-custom-cursor');
      var cursorDot = cursorEl.querySelector('.cursor__dot');
      var cursorRing = cursorEl.querySelector('.cursor__ring');
      var cx = mx, cy = my;
      var rx = mx, ry = my;

      function animateCursor() {
        cx += (mx - cx) * 0.2;
        cy += (my - cy) * 0.2;
        rx += (mx - rx) * 0.08;
        ry += (my - ry) * 0.08;
        cursorDot.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
        cursorRing.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';

        var underEl = document.elementFromPoint(mx, my);
        var onDark = false;
        if (underEl) {
          darkSections.forEach(function (sec) {
            if (sec.contains(underEl)) onDark = true;
          });
        }
        if (onDark) {
          cursorEl.classList.add('is-inverted');
        } else {
          cursorEl.classList.remove('is-inverted');
        }
        requestAnimationFrame(animateCursor);
      }
      animateCursor();

      var hoverTargets = document.querySelectorAll('a, button, [data-magnetic], .portfolio__project');
      hoverTargets.forEach(function (el) {
        el.addEventListener('mouseenter', function () { cursorEl.classList.add('is-hover'); });
        el.addEventListener('mouseleave', function () { cursorEl.classList.remove('is-hover'); });
      });
    }

    /* ========== MAGNETIC HOVER ========== */
    if (isDesktop && !reduced) {
      var magnetics = document.querySelectorAll('[data-magnetic]');
      magnetics.forEach(function (el) {
        var strength = parseFloat(el.getAttribute('data-strength')) || 0.3;
        el.addEventListener('mousemove', function (e) {
          var rect = el.getBoundingClientRect();
          var dx = e.clientX - (rect.left + rect.width / 2);
          var dy = e.clientY - (rect.top + rect.height / 2);
          gsap.to(el, { x: dx * strength, y: dy * strength, duration: 0.4, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', function () {
          gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' });
        });
      });
    }

    /* ========== THREE.JS HERO ========== */
    var heroCanvas = document.getElementById('heroCanvas');
    var threeScene, threeCamera, threeRenderer, mainMesh, torus1, torus2, innerMesh, particles;
    var heroVisible = true;

    if (heroCanvas && !reduced) {
      threeScene = new THREE.Scene();
      threeCamera = new THREE.PerspectiveCamera(50, heroCanvas.clientWidth / heroCanvas.clientHeight, 0.1, 100);
      threeCamera.position.z = 7;

      threeRenderer = new THREE.WebGLRenderer({ canvas: heroCanvas, alpha: true, antialias: !isMobile });
      threeRenderer.setSize(heroCanvas.clientWidth, heroCanvas.clientHeight);
      threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      threeRenderer.setClearColor(0x000000, 0);

      var icoDetail = isMobile ? 1 : 2;
      mainMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.5, icoDetail),
        new THREE.MeshStandardMaterial({ color: 0x0D3B2C, metalness: 0.6, roughness: 0.3, wireframe: true, transparent: true, opacity: 0.25 })
      );
      threeScene.add(mainMesh);

      torus1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.6, 0.02, 16, 100),
        new THREE.MeshStandardMaterial({ color: 0x2D8B5A, metalness: 0.8, roughness: 0.1, transparent: true, opacity: 0.35 })
      );
      torus1.rotation.x = Math.PI / 3;
      threeScene.add(torus1);

      torus2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.0, 0.015, 16, 100),
        new THREE.MeshStandardMaterial({ color: 0x7A9E8B, metalness: 0.8, roughness: 0.1, transparent: true, opacity: 0.2 })
      );
      torus2.rotation.x = -Math.PI / 4;
      torus2.rotation.y = Math.PI / 6;
      threeScene.add(torus2);

      innerMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.9, 0),
        new THREE.MeshStandardMaterial({ color: 0x3BA859, metalness: 0.4, roughness: 0.5, wireframe: true, transparent: true, opacity: 0.15 })
      );
      threeScene.add(innerMesh);

      var pCount = isMobile ? 300 : 1000;
      var pGeom = new THREE.BufferGeometry();
      var pPositions = new Float32Array(pCount * 3);
      for (var i = 0; i < pCount; i++) {
        pPositions[i * 3] = (Math.random() - 0.5) * 14;
        pPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
        pPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      }
      pGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
      particles = new THREE.Points(pGeom, new THREE.PointsMaterial({ color: 0x2D8B5A, size: isMobile ? 0.015 : 0.02, transparent: true, opacity: 0.3 }));
      threeScene.add(particles);

      threeScene.add(new THREE.AmbientLight(0xffffff, 0.8));
      var pl1 = new THREE.PointLight(0x2D8B5A, 1.5, 20);
      pl1.position.set(5, 3, 5);
      threeScene.add(pl1);
      var pl2 = new THREE.PointLight(0x7A9E8B, 1, 20);
      pl2.position.set(-5, -3, 3);
      threeScene.add(pl2);

      var heroSection = document.getElementById('hero');
      if (heroSection) {
        var heroObs = new IntersectionObserver(function (entries) { heroVisible = entries[0].isIntersecting; }, { threshold: 0.05 });
        heroObs.observe(heroSection);
      }

      var scrollTarget = { camZ: 7, scale: 1 };
      ScrollTrigger.create({
        trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true,
        onUpdate: function (self) {
          scrollTarget.camZ = 7 + self.progress * 3;
          scrollTarget.scale = 1 - self.progress * 0.15;
        }
      });

      var clock = new THREE.Clock();
      function renderThree() {
        requestAnimationFrame(renderThree);
        if (!heroVisible) return;
        var t = clock.getElapsedTime();
        var nmx = (mx / window.innerWidth - 0.5) * 2;
        var nmy = (my / window.innerHeight - 0.5) * 2;

        mainMesh.rotation.x += 0.002; mainMesh.rotation.y += 0.003;
        mainMesh.rotation.x += nmy * 0.001; mainMesh.rotation.y += nmx * 0.001;
        torus1.rotation.y += 0.004; torus1.rotation.z += 0.002;
        torus2.rotation.y -= 0.003; torus2.rotation.x += 0.001;
        innerMesh.rotation.x -= 0.005; innerMesh.rotation.y += 0.004;
        particles.rotation.y += 0.0005; particles.rotation.x += 0.0002;

        var breathe = 1 + Math.sin(t * 0.8) * 0.03;
        var s = scrollTarget.scale * breathe;
        mainMesh.scale.set(s, s, s);
        threeCamera.position.z += (scrollTarget.camZ - threeCamera.position.z) * 0.05;
        threeRenderer.render(threeScene, threeCamera);
      }
      renderThree();
    }

    /* ========== SPLIT TEXT ========== */
    function splitTextToChars(el) {
      var text = el.textContent;
      el.innerHTML = '';
      el.setAttribute('aria-label', text);
      for (var i = 0; i < text.length; i++) {
        var span = document.createElement('span');
        span.className = 'char';
        span.setAttribute('aria-hidden', 'true');
        span.innerHTML = text[i] === ' ' ? '&nbsp;' : text[i];
        el.appendChild(span);
      }
      return el.querySelectorAll('.char');
    }

    /* ========== LINE WRAP ========== */
    function wrapLines(el) {
      var lines = el.innerHTML.split('<br>');
      el.innerHTML = '';
      lines.forEach(function (line) {
        var wrapper = document.createElement('span');
        wrapper.className = 'line-wrap';
        var inner = document.createElement('span');
        inner.className = 'line-wrap__inner';
        inner.innerHTML = line;
        wrapper.appendChild(inner);
        el.appendChild(wrapper);
      });
      return el.querySelectorAll('.line-wrap__inner');
    }

    /* ========== HERO INTRO ========== */
    function runHeroIntro() {
      var heroTitleLines = document.querySelectorAll('.hero__title-line[data-split]');
      var allChars = [];
      heroTitleLines.forEach(function (line) {
        var chars = splitTextToChars(line);
        chars.forEach(function (c) { allChars.push(c); });
      });

      var heroTL = gsap.timeline({ delay: 0.3 });
      heroTL.to(allChars, { opacity: 1, y: 0, rotateX: 0, duration: 0.8, ease: 'power3.out', stagger: 0.025 });
      heroTL.to('.hero__label', { opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.4');
      heroTL.to('.hero__subtitle', { opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.5');
      heroTL.to('.hero__scroll-indicator', { opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.3');
    }

    /* ========== ALL SCROLL ANIMATIONS ========== */
    function initScrollAnimations() {

      /* --- Nav scroll --- */
      var nav = document.getElementById('nav');
      if (nav) {
        ScrollTrigger.create({
          start: 80,
          onUpdate: function (self) {
            if (self.scroll() > 80) nav.classList.add('is-scrolled');
            else nav.classList.remove('is-scrolled');
          }
        });
      }

      /* --- Hero exit (scrub, safe) --- */
      gsap.to('.hero__content', {
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
        y: -60, opacity: 0, ease: 'none'
      });

      /* --- Manifesto horizontal scroll --- */
      var manifestoTrack = document.getElementById('manifestoTrack');
      var manifestoPin = document.getElementById('manifestoPin');
      if (manifestoTrack && manifestoPin) {
        var slides = manifestoTrack.querySelectorAll('.manifesto__slide');
        var slideCount = slides.length;
        var firstContent = slides[0] ? slides[0].querySelector('.manifesto__slide-content') : null;
        if (firstContent) firstContent.classList.add('is-active');

        ScrollTrigger.create({
          trigger: '#manifesto',
          start: 'top top',
          end: function () { return '+=' + (window.innerWidth * (slideCount - 1)); },
          pin: manifestoPin,
          scrub: 1,
          anticipatePin: 1,
          onUpdate: function (self) {
            var progress = self.progress;
            gsap.set(manifestoTrack, { x: -progress * (slideCount - 1) * window.innerWidth });
            slides.forEach(function (slide, idx) {
              var content = slide.querySelector('.manifesto__slide-content');
              if (!content) return;
              var dist = Math.abs(progress - idx / (slideCount - 1));
              if (dist < 0.15) content.classList.add('is-active');
              else content.classList.remove('is-active');
            });
          }
        });
      }

      /* --- Dividers --- */
      document.querySelectorAll('.divider__line').forEach(function (line) {
        ScrollTrigger.create({
          trigger: line,
          start: 'top 90%',
          once: true,
          onEnter: function () {
            gsap.to(line, { scaleX: 1, duration: 1.2, ease: 'power3.inOut' });
          }
        });
      });

      /* --- Line-by-line reveals --- */
      document.querySelectorAll('[data-line-reveal]').forEach(function (el) {
        var lines = wrapLines(el);
        ScrollTrigger.create({
          trigger: el,
          start: 'top 85%',
          once: true,
          onEnter: function () {
            gsap.to(lines, { y: '0%', duration: 0.9, ease: 'power3.out', stagger: 0.12 });
          }
        });
      });

      /* --- Clip-path reveals (portfolio images) --- */
      document.querySelectorAll('.portfolio__project-img[data-reveal]').forEach(function (el) {
        gsap.set(el, { clipPath: 'inset(100% 0 0 0)' });
        ScrollTrigger.create({
          trigger: el,
          start: 'top 85%',
          once: true,
          onEnter: function () {
            gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'power3.inOut' });
          }
        });
      });

      /* --- Section labels --- */
      var sectionLabels = document.querySelectorAll('.section-label[data-reveal]');
      hideForRevealSmall(sectionLabels);
      revealOnScroll(sectionLabels, { duration: 0.8, ease: 'power2.out' });

      /* --- Competenze cards --- */
      var comCards = document.querySelectorAll('.competenze__card[data-reveal]');
      hideForReveal(comCards);
      revealOnScroll(comCards, { stagger: 0.08 });

      /* --- Portfolio projects --- */
      var portProjects = document.querySelectorAll('.portfolio__project');
      hideForReveal(portProjects);
      revealOnScroll(portProjects, { stagger: 0.1 });

      /* --- Portfolio parallax --- */
      if (isDesktop) {
        document.querySelectorAll('.portfolio__project-img').forEach(function (img) {
          var target = img.querySelector('.portfolio__project-placeholder') || img;
          gsap.fromTo(target, { y: 20 }, {
            y: -20, ease: 'none',
            scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
          });
        });
      }

      /* --- Process steps --- */
      var procSteps = document.querySelectorAll('.processo__step[data-reveal]');
      hideForReveal(procSteps);
      revealOnScroll(procSteps, { stagger: 0.12 });

      /* --- Portfolio CTA --- */
      var portfolioCta = document.querySelector('.portfolio__cta');
      if (portfolioCta) {
        hideForRevealSmall([portfolioCta]);
        revealOnScroll([portfolioCta], { ease: 'power2.out' });
      }

      /* --- Contatto subtitle --- */
      var contattoSub = document.querySelector('.contatto__subtitle');
      if (contattoSub) {
        hideForRevealSmall([contattoSub]);
        revealOnScroll([contattoSub], { ease: 'power2.out' });
      }

      /* --- Numeri digits --- */
      var numeriDigits = document.querySelectorAll('.numeri__digit');
      var numeriBig = document.getElementById('numeriBig');
      if (numeriBig && numeriDigits.length) {
        gsap.set(numeriDigits, { opacity: 0, y: 40 });
        ScrollTrigger.create({
          trigger: numeriBig,
          start: 'top 85%',
          once: true,
          onEnter: function () {
            gsap.to(numeriDigits, {
              opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
              onComplete: function () {
                numeriDigits.forEach(function (d) { d.classList.add('is-visible'); gsap.set(d, { clearProps: 'opacity,y,transform' }); });
              }
            });
          }
        });
      }

      /* --- Numeri tagline --- */
      var numeriTagline = document.getElementById('numeriTagline');
      if (numeriTagline) {
        gsap.set(numeriTagline, { opacity: 0, y: 20 });
        ScrollTrigger.create({
          trigger: numeriTagline,
          start: 'top 88%',
          once: true,
          onEnter: function () {
            gsap.to(numeriTagline, {
              opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
              onComplete: function () { numeriTagline.classList.add('is-visible'); gsap.set(numeriTagline, { clearProps: 'opacity,y,transform' }); }
            });
          }
        });
      }

      /* --- Numeri facts --- */
      var factEls = document.querySelectorAll('.numeri__fact[data-reveal]');
      hideForReveal(factEls);
      revealOnScroll(factEls, { stagger: 0.15 });

      /* --- Counter animation --- */
      document.querySelectorAll('[data-count]').forEach(function (el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        ScrollTrigger.create({
          trigger: el,
          start: 'top 92%',
          once: true,
          onEnter: function () {
            var obj = { val: 0 };
            gsap.to(obj, {
              val: target, duration: 2, ease: 'power2.out',
              onUpdate: function () { el.textContent = Math.round(obj.val); }
            });
          }
        });
      });

    } /* end initScrollAnimations */

              /* ========== PORTFOLIO HOVER IMAGE ========== */
    var projectHoverImg = document.getElementById('projectHoverImg');
    var projectHoverInner = projectHoverImg ? projectHoverImg.querySelector('.project-hover-img__inner') : null;
    if (isDesktop && projectHoverImg && projectHoverInner) {
      var projects = document.querySelectorAll('.portfolio__project');
      var hoverActive = false;
      var targetX = 0;
      var targetY = 0;
      var currentX = 0;
      var currentY = 0;

      function positionHoverImg() {
        projectHoverImg.style.left = currentX + 'px';
        projectHoverImg.style.top = currentY + 'px';
      }

      projects.forEach(function (proj) {
        proj.addEventListener('mousemove', function (e) {
          targetX = e.clientX + 20;
          targetY = e.clientY - 110;

          if (!hoverActive) {
            var gradient = proj.getAttribute('data-img-gradient') || 'linear-gradient(135deg,#D4E7DB,#A8CFBA)';
            projectHoverInner.style.background = gradient;

            currentX = targetX;
            currentY = targetY;
            positionHoverImg();

            projectHoverImg.classList.add('is-visible');
            gsap.fromTo(projectHoverImg, { opacity: 0 }, { opacity: 1, duration: 0.3, overwrite: true });

            hoverActive = true;
          }
        });

        proj.addEventListener('mouseleave', function () {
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
    var navDots = document.querySelectorAll('.nav__dot');
    var sections = document.querySelectorAll('section[id]');

    if (navProgressFill) {
      window.addEventListener('scroll', function () {
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        navProgressFill.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
      });
    }

    if (navDots.length > 0 && sections.length > 0) {
      sections.forEach(function (section, idx) {
        ScrollTrigger.create({
          trigger: section, start: 'top center', end: 'bottom center',
          onEnter: function () { setActiveDot(idx); },
          onEnterBack: function () { setActiveDot(idx); }
        });
      });
    }

    function setActiveDot(idx) {
      navDots.forEach(function (dot, i) {
        if (i === idx) dot.classList.add('is-active');
        else dot.classList.remove('is-active');
      });
    }

    navDots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var target = dot.getAttribute('data-target');
        if (target) gsap.to(window, { duration: 1.2, scrollTo: target, ease: 'power3.inOut' });
      });
    });

    /* ========== ANCHOR SCROLL ========== */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var target = a.getAttribute('href');
        if (target && target.length > 1) {
          e.preventDefault();
          gsap.to(window, { duration: 1.2, scrollTo: target, ease: 'power3.inOut' });
          var mm = document.getElementById('mobileMenu');
          var bg = document.getElementById('navBurger');
          if (mm && mm.classList.contains('is-open')) {
            mm.classList.remove('is-open');
            if (bg) bg.classList.remove('is-active');
            document.body.classList.remove('menu-open');
            if (lenis) lenis.start();
          }
        }
      });
    });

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
          mobileMenu.classList.remove('is-open');
          navBurger.classList.remove('is-active');
          document.body.classList.remove('menu-open');
          if (lenis) lenis.start();
        } else {
          mobileMenu.classList.add('is-open');
          navBurger.classList.add('is-active');
          document.body.classList.add('menu-open');
          if (lenis) lenis.stop();
        }
      });
    }

    /* ========== CONTACT FORM ========== */
    var contactForm = document.getElementById('contactForm');
    var contactSuccess = document.getElementById('contactSuccess');
    var contactSubmit = document.getElementById('contactSubmit');
    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (contactSubmit) contactSubmit.classList.add('is-loading');
        setTimeout(function () {
          if (contactSubmit) contactSubmit.classList.remove('is-loading');
          if (contactSuccess) contactSuccess.classList.add('is-visible');
          contactForm.reset();
          setTimeout(function () {
            if (contactSuccess) contactSuccess.classList.remove('is-visible');
          }, 5000);
        }, 2000);
      });
    }

    /* ========== RESIZE ========== */
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        isMobile = window.innerWidth < 768;
        if (threeRenderer && heroCanvas) {
          threeCamera.aspect = heroCanvas.clientWidth / heroCanvas.clientHeight;
          threeCamera.updateProjectionMatrix();
          threeRenderer.setSize(heroCanvas.clientWidth, heroCanvas.clientHeight);
        }
        ScrollTrigger.refresh();
      }, 250);
    });

  } /* end init */
})();
