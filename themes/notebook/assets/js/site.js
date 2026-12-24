// Lightboxes. Both fade in and out (200 ms), unless the visitor asks for reduced motion.
// Without JavaScript, video links go straight to YouTube and photos open as plain images.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Shared open and close with a short fade. onClosed runs once the dialog is shut.
  function lightbox(dialog, onClosed) {
    function finish() {
      dialog.classList.remove('closing');
      if (dialog.open) dialog.close();
    }
    function close() {
      if (!dialog.open || dialog.classList.contains('closing')) return;
      if (still.matches) { finish(); return; }
      dialog.classList.add('closing');
      setTimeout(finish, 200);
    }
    dialog.addEventListener('click', function (ev) {
      if (ev.target === dialog || ev.target.hasAttribute('data-backdrop') || ev.target.closest('[data-close]')) close();
    });
    dialog.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
    dialog.addEventListener('close', function () {
      dialog.classList.remove('closing');
      if (onClosed) onClosed();
    });
    return { open: function () { dialog.showModal(); }, close: close };
  }

  // Video lightbox. Links with data-video open a YouTube player.
  // Uses youtube-nocookie.com, YouTube's privacy-enhanced mode.
  var vdialog = document.getElementById('video-dialog');
  if (vdialog && typeof vdialog.showModal === 'function') {
    var frame = vdialog.querySelector('.lb-frame');
    // Removing the player when the dialog shuts is what stops the video.
    var video = lightbox(vdialog, function () { frame.innerHTML = ''; });

    var embedUrl = function (raw) {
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
    };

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
      video.open();
    });
  }

  // Photo lightbox for the gallery. Arrow keys and the side buttons move between photos.
  var pdialog = document.getElementById('photo-dialog');
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-photo]'));
  if (pdialog && typeof pdialog.showModal === 'function' && links.length) {
    var img = pdialog.querySelector('.lbp-img');
    var fig = pdialog.querySelector('.lbp-fig');
    var cap = pdialog.querySelector('.lbp-cap');
    var prev = pdialog.querySelector('.lbp-prev');
    var next = pdialog.querySelector('.lbp-next');
    var current = 0;
    var token = 0;
    var photo = lightbox(pdialog, function () { token++; img.removeAttribute('src'); });

    var load = function (src) {
      var el = new Image();
      el.src = src;
      if (el.decode) return el.decode().then(function () { return el; }, function () { return el; });
      return new Promise(function (done) { el.onload = el.onerror = function () { done(el); }; });
    };
    var wait = function (ms) { return new Promise(function (done) { setTimeout(done, ms); }); };

    // Fade the current photo and caption out, wait until the next photo is decoded,
    // then swap both at once and fade them back in, so the caption never runs ahead.
    var show = function (i) {
      current = (i + links.length) % links.length;
      var t = ++token;
      var a = links[current];
      var thumb = a.querySelector('img');
      var f = a.closest('figure');
      // The large view uses the longer caption when there is one.
      var fc = f && (f.querySelector('template.gal-cap-large') || f.querySelector('figcaption'));
      fig.classList.add('lbp-hide');
      Promise.all([load(a.getAttribute('href')), wait(still.matches ? 0 : 150)]).then(function (r) {
        if (t !== token) return;
        var el = r[0];
        el.className = 'lbp-img';
        el.width = parseInt(a.getAttribute('data-w'), 10) || el.naturalWidth;
        el.height = parseInt(a.getAttribute('data-h'), 10) || el.naturalHeight;
        el.alt = thumb ? thumb.alt : '';
        img.replaceWith(el);
        img = el;
        cap.innerHTML = fc ? fc.innerHTML : '';
        requestAnimationFrame(function () { fig.classList.remove('lbp-hide'); });
        // Warm the neighbors so the next tap is quick.
        [current - 1, current + 1].forEach(function (n) {
          var l = links[(n + links.length) % links.length];
          (new Image()).src = l.getAttribute('href');
        });
      });
      prev.hidden = next.hidden = links.length < 2;
    };

    links.forEach(function (a, i) {
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
        ev.preventDefault();
        show(i);
        photo.open();
      });
    });
    pdialog.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-step]');
      if (b) show(current + parseInt(b.getAttribute('data-step'), 10));
    });
    pdialog.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); show(current - 1); }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); show(current + 1); }
    });
  }
})();
