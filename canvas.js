// Loads the Canvas sync code fresh on every visit, so updates show up right away.
(function () {
  var s = document.createElement('script');
  s.src = 'canvas-app.js?v=' + Date.now();
  document.body.appendChild(s);
})();
