// Page behaviour: theme switch, language memory, mobile menu, header border, diagram pulse.
(function () {
  var root = document.documentElement;

  function store(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* storage blocked: the choice simply isn't remembered */
    }
  }

  // ---- Theme ----
  var themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme');
      if (!current) {
        current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store('theme', next);
    });
  }

  // ---- Language: remember the choice (theme-init.js opens every page at the top) ----
  document.querySelectorAll('a[data-lang]').forEach(function (link) {
    link.addEventListener('click', function () {
      store('lang', link.getAttribute('data-lang'));
    });
  });

  // ---- In-page links scroll to the section without writing #section into the address ----
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var id = link.getAttribute('href').slice(1);
    var target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  // ---- Mobile menu ----
  var menuBtn = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', menuBtn.getAttribute(open ? 'data-close' : 'data-open'));
    menu.hidden = !open;
    // Keep keyboard focus inside the open menu: the page behind it cannot be reached.
    ['main', '.site-footer', '.skip-link'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.inert = open;
    });
    document.body.classList.toggle('menu-open', open);
    if (open) {
      var first = menu.querySelector('a');
      if (first) first.focus();
    }
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    // Close the menu if the window grows to desktop width.
    window.matchMedia('(min-width: 1101px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  // ---- Header border once the page is scrolled ----
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---- Leak-check diagram: the pulse runs when the diagram comes into view, and again on hover ----
  var diagram = document.querySelector('.diagram');
  if (diagram) {
    var run = function () {
      diagram.classList.remove('is-running');
      void diagram.offsetWidth; // restart the CSS animation
      diagram.classList.add('is-running');
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          run();
          io.disconnect();
        }
      }, { threshold: 0.6 });
      io.observe(diagram);
    }
    diagram.addEventListener('mouseenter', run);
  }

  // The map in Education animates once, when it scrolls into view.
  var eduMap = document.querySelector('.edu__map');
  if (eduMap) {
    if ('IntersectionObserver' in window) {
      var mapIo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          eduMap.classList.add('is-visible');
          mapIo.disconnect();
        }
      }, { threshold: 0.3 });
      mapIo.observe(eduMap);
    } else {
      eduMap.classList.add('is-visible');
    }
  }
})();
