(function () {
  var q = document.getElementById('q');
  if (!q) return;
  var rows = [].slice.call(document.querySelectorAll('#results .row'));
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  var timer;
  function run() {
    var terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;
    rows.forEach(function (row) {
      var text = row.textContent.toLowerCase();
      var show = terms.length
        ? terms.every(function (t) { return text.indexOf(t) > -1; })
        : row.hasAttribute('data-default');
      row.hidden = !show;
      if (show) shown++;
    });
    empty.hidden = shown > 0;
    count.textContent = terms.length ? shown + (shown === 1 ? ' result' : ' results') : '';
    clearTimeout(timer);
    if (terms.length && window.posthog) {
      timer = setTimeout(function () {
        window.posthog.capture('site_search', { query: q.value.trim(), results: shown });
      }, 1200);
    }
  }
  q.addEventListener('input', run);
  run();
})();
