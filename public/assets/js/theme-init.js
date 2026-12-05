// Runs before the page paints, so a saved theme never flashes the wrong colours.
// Without a saved choice the CSS follows the system setting (prefers-color-scheme).
(function () {
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  } catch (e) {
    /* storage blocked: follow the system theme */
  }
})();

// Every visit starts at the top of the page: no restored scroll position and no jump to an old #section.
(function () {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
})();
