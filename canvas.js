// Loads the site's add-on pages fresh on every visit, so updates show up right away.
(function () {
  ['canvas-app.js', 'spanish.js'].forEach(function (f) {
    var s = document.createElement('script');
    s.src = f + '?v=' + Date.now();
    s.async = false;
    document.body.appendChild(s);
  });
})();
