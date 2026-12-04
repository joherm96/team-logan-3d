/* Team Logan archive. Pages work with JavaScript off; this file only adds the town embed contract.
 *
 * Embed contract (master plan conv. 13 / 3.2):
 *   - embed = "?embed=1" in the URL, or the page is inside a frame (window.top !== window).
 *   - in embed: <html class="embed"> hides the header, footer and sound dock (archive.css),
 *     Escape is forwarded to the parent with postMessage('logan:esc'),
 *     "Back to the town" posts 'logan:close' to the parent instead of navigating,
 *     every internal link keeps embed=1 and navigates with location.replace (no frame history entries),
 *     and no audio is ever loaded or played.
 * Loaded in <head> without defer so the embed class lands before first paint.
 */
(function () {
  'use strict';

  var EMBED = false;
  try {
    EMBED = /(?:^|[?&])embed=1(?:&|$)/.test(location.search) || window.top !== window;
  } catch (e) { EMBED = true; } // cross-origin top: certainly framed
  if (EMBED) document.documentElement.classList.add('embed');

  function post(msg) {
    try { window.parent.postMessage(msg, location.origin); } catch (e) { /* no parent */ }
  }

  /* Same-origin archive link -> its href (still relative) with embed=1 added and the hash kept; null = leave alone. */
  function embedHref(a) {
    if (!a || !a.getAttribute) return null;
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download') || a.classList.contains('back-town')) return null;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return null;
    var hash = '', i = raw.indexOf('#');
    if (i >= 0) { hash = raw.slice(i); raw = raw.slice(0, i); }
    var q = '', j = raw.indexOf('?');
    if (j >= 0) { q = raw.slice(j + 1); raw = raw.slice(0, j); }
    q = q.split('&').filter(function (x) { return x && x.indexOf('embed=') !== 0; });
    q.push('embed=1');
    return raw + '?' + q.join('&') + hash;
  }

  function init() {
    if (!EMBED) return;
    // keep embed=1 on every internal link so state survives navigation even before a click is handled
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var h = embedHref(links[i]);
      if (h) links[i].setAttribute('href', h);
    }
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.classList.contains('back-town')) { e.preventDefault(); post('logan:close'); return; }
      var raw = a.getAttribute('href');
      if (raw.charAt(0) === '#') { // same-page anchor: still no frame history entry
        e.preventDefault();
        location.replace(location.href.split('#')[0] + raw);
        return;
      }
      var h = embedHref(a);
      if (!h) return;
      e.preventDefault();
      location.replace(new URL(h, location.href).href);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') post('logan:esc');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* ===== WP10 SOUND RESUME (owned by WP10; leave this section for them) =====
   * Archive pages resume the town's music on the first click when sessionStorage says it was playing and not muted
   * (keys logan3d.music.playing, logan3d.music.pos, local logan3d.music). Any embedded page NEVER plays audio:
   * everything WP10 adds here must sit inside `if (!EMBED) { ... }`. Nothing is loaded or played yet.
   */
  if (!EMBED) {
    /* WP10: sound-resume code goes here. */
  }
  /* ===== end WP10 SOUND RESUME ===== */
})();
