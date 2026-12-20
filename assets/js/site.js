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

// Named PostHog events for outbound links, file downloads and email links.
(function () {
  var FILE_RE = /\.(pdf|zip|docx?|pptx?|xlsx?|csv)$/i;
  var NAMED = { 'linkedin.com': 'linkedin', 'github.com': 'github', 'youtube.com': 'youtube', 'youtu.be': 'youtube' };

  function destination(host) {
    host = host.replace(/^www\./, '');
    for (var d in NAMED) {
      if (host === d || host.slice(-(d.length + 1)) === '.' + d) return NAMED[d];
    }
    return 'other';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !window.posthog) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    var props = {
      url: url.href,
      link_text: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 100),
      page: location.pathname
    };
    var opts = { transport: 'sendBeacon' };

    if (url.protocol === 'mailto:') {
      window.posthog.capture('email_link_clicked', props, opts);
    } else if (FILE_RE.test(url.pathname)) {
      props.file_name = decodeURIComponent(url.pathname.split('/').pop());
      window.posthog.capture('file_downloaded', props, opts);
    } else if (/^https?:$/.test(url.protocol) && url.hostname !== location.hostname) {
      props.domain = url.hostname.replace(/^www\./, '');
      props.destination = destination(url.hostname);
      window.posthog.capture('outbound_link_clicked', props, opts);
    }
  }, true);
})();

// Expand a project's details panel automatically when navigated to via #hash.
(function () {
  function openTargetProject() {
    if (!location.hash) return;
    var el = document.getElementById(location.hash.slice(1));
    var details = el && el.querySelector('details.project-details');
    if (details) details.open = true;
  }
  window.addEventListener('hashchange', openTargetProject);
  openTargetProject();
})();
