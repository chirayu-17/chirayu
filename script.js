  /* ==========================================================================
     PORTFOLIO INTERACTIVITY — vanilla JS, no dependencies.
     Sections:
       1. Mobile navigation toggle (+ BubbleMenu-style staggered pop-in)
       2. Sticky navbar background on scroll
       3. Smooth-scroll + auto-close mobile menu on link click
       4. Active nav-link highlighting via IntersectionObserver
       5. Scroll-reveal animations via IntersectionObserver
       6. Hero terminal typewriter effect
       7. Back-to-top button visibility + click handler
       8. Dynamic copyright year
       9. BlurText-style word-by-word heading reveal
      10. ProfileCard-style tilt + shine on the hero avatar
      11. ClickSpark — red spark burst on every click
      12. LightRays — animated light beams behind the hero (canvas 2D)
     ========================================================================== */
  (function () {
    'use strict';

    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------
       1. Mobile navigation toggle
       ------------------------------------------------------------------ */
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');
    var mobileNavAnchors = navLinks.querySelectorAll('a');

    // Alternating rotation per pill, echoing BubbleMenu's per-item `rotation`
    // prop — small so it reads as "playful bubbles", not crooked text.
    var bubbleRotations = [-6, 5, -4, 6, -5];
    mobileNavAnchors.forEach(function (link, i) {
      link.style.setProperty('--bubble-rot', bubbleRotations[i % bubbleRotations.length] + 'deg');
    });

    function setBubbleStagger(isOpening) {
      mobileNavAnchors.forEach(function (link, i) {
        // Stagger on the way in for the pop-in effect; snap back to no delay
        // on the way out so the menu closes promptly instead of trailing off.
        link.style.transitionDelay = (isOpening && !prefersReducedMotion) ? (i * 55) + 'ms' : '0ms';
      });
    }

    function closeMobileMenu() {
      setBubbleStagger(false);
      navLinks.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    function toggleMobileMenu() {
      var isOpen = navLinks.classList.toggle('is-open');
      setBubbleStagger(isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    navToggle.addEventListener('click', toggleMobileMenu);

    // Close the menu if the user clicks outside of it
    document.addEventListener('click', function (e) {
      var clickedInsideNav = navLinks.contains(e.target) || navToggle.contains(e.target);
      if (!clickedInsideNav && navLinks.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });

    // Close the menu on Escape key for keyboard users
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });

    /* ------------------------------------------------------------------
       2. Sticky navbar background on scroll
       ------------------------------------------------------------------ */
    var navbar = document.getElementById('navbar');
    function handleNavbarScroll() {
      if (window.scrollY > 12) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    }
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    handleNavbarScroll();

    /* ------------------------------------------------------------------
       3. Close mobile menu automatically when a nav link is clicked
          (native smooth scrolling is handled by CSS `scroll-behavior`)
       ------------------------------------------------------------------ */
    var navAnchors = document.querySelectorAll('[data-nav]');
    navAnchors.forEach(function (anchor) {
      anchor.addEventListener('click', function () {
        if (navLinks.classList.contains('is-open')) closeMobileMenu();
      });
    });

    /* ------------------------------------------------------------------
       4. Active nav-link highlighting as the user scrolls through sections
       ------------------------------------------------------------------ */
    var sections = document.querySelectorAll('main section[id]');
    var navLinkMap = {};
    navAnchors.forEach(function (a) {
      navLinkMap[a.getAttribute('href').replace('#', '')] = a;
    });

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var id = entry.target.getAttribute('id');
        var link = navLinkMap[id];
        if (!link) return;
        if (entry.isIntersecting) {
          navAnchors.forEach(function (a) { a.classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

    sections.forEach(function (section) { sectionObserver.observe(section); });

    /* ------------------------------------------------------------------
       5. Scroll-reveal animations for elements marked [data-reveal]
       ------------------------------------------------------------------ */
    var revealTargets = document.querySelectorAll('[data-reveal]');

    if (prefersReducedMotion) {
      // Skip the animation entirely and just show the content
      revealTargets.forEach(function (el) { el.classList.add('is-revealed'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target); // animate once, then stop watching
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

      revealTargets.forEach(function (el) { revealObserver.observe(el); });
    }

    /* ------------------------------------------------------------------
       6. Hero terminal typewriter effect
          Cycles through a set of short statements, typing and deleting
          each one to reinforce the "developer terminal" motif.
       ------------------------------------------------------------------ */
    var typewriterEl = document.getElementById('typewriter');
    var phrases = [
      'building secure software.',
      'exploring offensive security.',
      'hacking on IoT & embedded systems.',
      'turning research into working code.'
    ];

    if (prefersReducedMotion) {
      // No animation: just show the first phrase statically
      typewriterEl.textContent = phrases[0];
    } else {
      (function typewriterLoop() {
        var phraseIndex = 0;
        var charIndex = 0;
        var isDeleting = false;

        function tick() {
          var currentPhrase = phrases[phraseIndex];

          if (!isDeleting) {
            charIndex++;
            typewriterEl.textContent = currentPhrase.slice(0, charIndex);
            if (charIndex === currentPhrase.length) {
              isDeleting = true;
              setTimeout(tick, 1600); // pause on the completed phrase
              return;
            }
          } else {
            charIndex--;
            typewriterEl.textContent = currentPhrase.slice(0, charIndex);
            if (charIndex === 0) {
              isDeleting = false;
              phraseIndex = (phraseIndex + 1) % phrases.length;
            }
          }

          var speed = isDeleting ? 35 : 55;
          setTimeout(tick, speed);
        }

        tick();
      })();
    }

    /* ------------------------------------------------------------------
       7. Back-to-top button
       ------------------------------------------------------------------ */
    var backToTop = document.getElementById('backToTop');
    function handleBackToTopVisibility() {
      if (window.scrollY > window.innerHeight * 0.8) {
        backToTop.classList.add('is-visible');
      } else {
        backToTop.classList.remove('is-visible');
      }
    }
    window.addEventListener('scroll', handleBackToTopVisibility, { passive: true });
    handleBackToTopVisibility();

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    /* ------------------------------------------------------------------
       8. Dynamic copyright year
       ------------------------------------------------------------------ */
    document.getElementById('year').textContent = new Date().getFullYear();

    /* ------------------------------------------------------------------
       9. BlurText-style word-by-word heading reveal
          Adapted from the React Bits "BlurText" component. Each
          [data-blur-text] element gets split into one <span class="blur-word">
          per word; element children (like the .gradient-text span in the
          hero headline) are kept intact and treated as a single "word" so
          their own styling/classes survive. An IntersectionObserver then
          adds .is-in once the heading scrolls into view, and the stagger
          comes from a transition-delay set per span below.
       ------------------------------------------------------------------ */
    function wrapWordsForBlur(el) {
      var childNodes = Array.prototype.slice.call(el.childNodes);
      var wordEls = [];
      var wordIndex = 0;

      el.textContent = ''; // rebuild the element's contents from scratch

      childNodes.forEach(function (node) {
        if (node.nodeType === Node.TEXT_NODE) {
          // Split on whitespace but keep the whitespace itself so word
          // spacing is preserved exactly as it was written in the HTML.
          var parts = node.textContent.split(/(\s+)/);
          parts.forEach(function (part) {
            if (part === '') return;
            if (/^\s+$/.test(part)) {
              el.appendChild(document.createTextNode(part));
              return;
            }
            var span = document.createElement('span');
            span.className = 'blur-word';
            span.style.transitionDelay = (wordIndex * 55) + 'ms';
            span.textContent = part;
            el.appendChild(span);
            wordEls.push(span);
            wordIndex++;
          });
        } else {
          // An element node (e.g. <span class="gradient-text">) — animate it
          // as one unit instead of tearing its markup apart.
          node.classList.add('blur-word');
          node.style.transitionDelay = (wordIndex * 55) + 'ms';
          el.appendChild(node);
          wordEls.push(node);
          wordIndex++;
        }
      });

      return wordEls;
    }

    var blurTargets = document.querySelectorAll('[data-blur-text]');
    var allBlurWords = [];
    blurTargets.forEach(function (el) {
      allBlurWords = allBlurWords.concat(wrapWordsForBlur(el));
    });

    if (prefersReducedMotion) {
      allBlurWords.forEach(function (span) { span.classList.add('is-in'); });
    } else {
      var blurObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var words = entry.target.querySelectorAll('.blur-word');
          words.forEach(function (span) { span.classList.add('is-in'); });
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.3, rootMargin: '0px 0px -40px 0px' });

      blurTargets.forEach(function (el) { blurObserver.observe(el); });
    }

    /* ------------------------------------------------------------------
       10. ProfileCard-style tilt + shine on the hero avatar
           Adapted from the React Bits "ProfileCard" component's pointer-
           tracking tilt. Reimplemented directly on pointer events (no
           spring/lerp loop needed at this size) and applied to the circular
           avatar frame rather than a rectangular card, to match the hero
           layout. Skipped for touch devices and reduced-motion users.
       ------------------------------------------------------------------ */
    var profileAvatar = document.getElementById('profileAvatar');
    var hasFinePointer = window.matchMedia('(pointer: fine)').matches;

    if (profileAvatar && hasFinePointer && !prefersReducedMotion) {
      var MAX_TILT_DEG = 14;

      profileAvatar.addEventListener('pointerenter', function () {
        profileAvatar.classList.add('is-tilting');
      });

      profileAvatar.addEventListener('pointermove', function (e) {
        var rect = profileAvatar.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;  // 0 -> 1 across the avatar
        var py = (e.clientY - rect.top) / rect.height;  // 0 -> 1 down the avatar

        var rotateY = (px - 0.5) * MAX_TILT_DEG * 2;
        var rotateX = (0.5 - py) * MAX_TILT_DEG * 2;

        profileAvatar.style.setProperty('--tilt-x', rotateX.toFixed(2) + 'deg');
        profileAvatar.style.setProperty('--tilt-y', rotateY.toFixed(2) + 'deg');
        profileAvatar.style.setProperty('--shine-x', (px * 100).toFixed(1) + '%');
        profileAvatar.style.setProperty('--shine-y', (py * 100).toFixed(1) + '%');
      });

      profileAvatar.addEventListener('pointerleave', function () {
        profileAvatar.classList.remove('is-tilting');
        profileAvatar.style.setProperty('--tilt-x', '0deg');
        profileAvatar.style.setProperty('--tilt-y', '0deg');
        profileAvatar.style.setProperty('--shine-x', '50%');
        profileAvatar.style.setProperty('--shine-y', '50%');
      });
    }

    /* ------------------------------------------------------------------
       11. ClickSpark — red spark burst on every click, site-wide
           Adapted from the React Bits "ClickSpark" component. The original
           wraps whatever React subtree should receive the effect; without a
           component tree to wrap, this listens on `document` instead and
           draws onto one full-viewport canvas appended to <body>.
       ------------------------------------------------------------------ */
    if (!prefersReducedMotion) {
      var sparkCanvas = document.createElement('canvas');
      sparkCanvas.id = 'clickSparkCanvas';
      sparkCanvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(sparkCanvas);
      var sparkCtx = sparkCanvas.getContext('2d');
      var sparks = [];

      var SPARK_COLOR = '#FF5757';
      var SPARK_SIZE = 9;
      var SPARK_RADIUS = 22;
      var SPARK_COUNT = 8;
      var SPARK_DURATION = 450; // ms

      function resizeSparkCanvas() {
        sparkCanvas.width = window.innerWidth;
        sparkCanvas.height = window.innerHeight;
      }
      resizeSparkCanvas();
      window.addEventListener('resize', resizeSparkCanvas);

      function easeOutSpark(t) { return t * (2 - t); }

      function drawSparks(timestamp) {
        sparkCtx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);

        sparks = sparks.filter(function (spark) {
          var elapsed = timestamp - spark.startTime;
          if (elapsed >= SPARK_DURATION) return false;

          var eased = easeOutSpark(elapsed / SPARK_DURATION);
          var distance = eased * SPARK_RADIUS;
          var lineLength = SPARK_SIZE * (1 - eased);

          var x1 = spark.x + distance * Math.cos(spark.angle);
          var y1 = spark.y + distance * Math.sin(spark.angle);
          var x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
          var y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

          sparkCtx.strokeStyle = SPARK_COLOR;
          sparkCtx.lineWidth = 2;
          sparkCtx.beginPath();
          sparkCtx.moveTo(x1, y1);
          sparkCtx.lineTo(x2, y2);
          sparkCtx.stroke();

          return true;
        });

        requestAnimationFrame(drawSparks);
      }
      requestAnimationFrame(drawSparks);

      document.addEventListener('click', function (e) {
        var now = performance.now();
        for (var i = 0; i < SPARK_COUNT; i++) {
          sparks.push({
            x: e.clientX,
            y: e.clientY,
            angle: (2 * Math.PI * i) / SPARK_COUNT,
            startTime: now
          });
        }
      });
    }

    /* ------------------------------------------------------------------
       12. LightRays — animated light beams behind the hero
           Adapted from the React Bits "LightRays" component. The original
           renders custom GLSL shaders through the `ogl` WebGL library —
           real horsepower for one decorative flourish, and an extra
           dependency this dependency-free site intentionally avoids. This
           draws the same idea (soft beams fanning from above, leaning
           gently toward the pointer) with plain canvas-2D gradients instead.
       ------------------------------------------------------------------ */
    var raysCanvas = document.getElementById('lightRays');
    if (raysCanvas && !prefersReducedMotion) {
      var raysCtx = raysCanvas.getContext('2d');
      var raysParent = raysCanvas.parentElement;
      var rayPointerX = 0.5; // 0 -> 1 across the hero's width
      var rayTime = 0;

      function resizeRaysCanvas() {
        var rect = raysParent.getBoundingClientRect();
        raysCanvas.width = rect.width;
        raysCanvas.height = rect.height;
      }
      resizeRaysCanvas();
      window.addEventListener('resize', resizeRaysCanvas);

      raysParent.addEventListener('pointermove', function (e) {
        var rect = raysParent.getBoundingClientRect();
        rayPointerX = (e.clientX - rect.left) / rect.width;
      });

      var RAY_COUNT = 5;
      var RAY_COLOR_RGB = '220, 38, 38'; // matches --accent-red

      function drawRays() {
        rayTime += 0.006;
        var w = raysCanvas.width;
        var h = raysCanvas.height;
        raysCtx.clearRect(0, 0, w, h);

        // Rays originate just above the hero and lean gently toward the
        // pointer's horizontal position — a cheap stand-in for the original
        // component's `followMouse` prop.
        var originX = w * (0.5 + (rayPointerX - 0.5) * 0.15);
        var originY = -h * 0.15;

        for (var i = 0; i < RAY_COUNT; i++) {
          var spread = 0.16 + i * 0.05;
          var wobble = Math.sin(rayTime + i * 1.3) * 0.05;
          var angle = -Math.PI / 2 + (i - (RAY_COUNT - 1) / 2) * spread + wobble;
          var length = h * 1.3;

          var endX = originX + Math.cos(angle) * length;
          var endY = originY + Math.sin(angle) * length;

          var gradient = raysCtx.createLinearGradient(originX, originY, endX, endY);
          gradient.addColorStop(0, 'rgba(' + RAY_COLOR_RGB + ', 0.35)');
          gradient.addColorStop(1, 'rgba(' + RAY_COLOR_RGB + ', 0)');

          raysCtx.strokeStyle = gradient;
          raysCtx.lineWidth = 90 + i * 20;
          raysCtx.lineCap = 'round';
          raysCtx.beginPath();
          raysCtx.moveTo(originX, originY);
          raysCtx.lineTo(endX, endY);
          raysCtx.stroke();
        }

        requestAnimationFrame(drawRays);
      }
      requestAnimationFrame(drawRays);
    }

  })();
