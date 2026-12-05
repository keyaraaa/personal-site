// Root page only: send the visitor to their language.
// Order: the language they picked before, then the browser's languages, then English.
(function () {
  var supported = ['kk', 'ru', 'en'];
  var lang = null;
  try {
    lang = localStorage.getItem('lang');
  } catch (e) {
    /* storage blocked */
  }
  if (supported.indexOf(lang) === -1) {
    lang = null;
    var prefs = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < prefs.length && !lang; i++) {
      var code = String(prefs[i]).toLowerCase().slice(0, 2);
      if (supported.indexOf(code) !== -1) lang = code;
    }
  }
  location.replace((lang || 'en') + '/index.html');
})();
