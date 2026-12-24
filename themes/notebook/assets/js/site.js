// Video lightbox. Links with data-video open a YouTube player in a dialog.
// Without JavaScript the same links go straight to YouTube.
// Uses youtube-nocookie.com, YouTube's privacy-enhanced mode.
(function () {
  var dialog = document.getElementById('video-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  var frame = dialog.querySelector('.lb-frame');

  function embedUrl(raw) {
    var u;
    try { u = new URL(raw); } catch (e) { return null; }
    if (!/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(u.hostname)) return null;
    var start = parseInt(u.searchParams.get('t') || u.searchParams.get('start') || '0', 10) || 0;
    var list = u.searchParams.get('list');
    var id = u.searchParams.get('v');
    var parts = u.pathname.split('/').filter(Boolean);
    if (!id && u.hostname.indexOf('youtu.be') > -1) id = parts[0];
    if (!id && (parts[0] === 'live' || parts[0] === 'embed' || parts[0] === 'shorts')) id = parts[1];
    var base = 'https://www.youtube-nocookie.com/embed/';
    var q = 'autoplay=1&rel=0';
    if (id) return base + id + '?' + q + (start ? '&start=' + start : '');
    if (list) return base + 'videoseries?list=' + encodeURIComponent(list) + '&' + q;
    return null;
  }

  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function finish() {
    dialog.classList.remove('closing');
    frame.innerHTML = '';
    if (dialog.open) dialog.close();
  }

  // Fade out for 200 ms, then close and remove the player so the video stops.
  function close() {
    if (!dialog.open || dialog.classList.contains('closing')) return;
    if (still.matches) { finish(); return; }
    dialog.classList.add('closing');
    setTimeout(finish, 200);
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-video]');
    if (!a) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
    var src = embedUrl(a.getAttribute('data-video'));
    if (!src) return;
    ev.preventDefault();
    var iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = 'YouTube video player';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.innerHTML = '';
    frame.appendChild(iframe);
    dialog.showModal();
  });

  dialog.addEventListener('click', function (ev) {
    if (ev.target === dialog || ev.target.closest('[data-close]')) close();
  });
  dialog.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
  dialog.addEventListener('close', function () { dialog.classList.remove('closing'); frame.innerHTML = ''; });
})();
