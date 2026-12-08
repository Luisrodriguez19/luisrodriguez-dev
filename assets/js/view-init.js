/* Runs in <head> before first paint: picks view + language to avoid a flash.
   Default without JS = classic CV (see soc.css). Values are allowlisted. */
(function () {
  var v = null, l = null;
  try {
    var q = new URLSearchParams(location.search);
    v = q.get('view');
    if (v !== 'cv' && v !== 'interactive') v = localStorage.getItem('lr.view');
    l = q.get('lang'); // Spanish is always the default; English only via the toggle or ?lang=en
  } catch (e) { /* storage blocked: fall back to defaults */ }
  var d = document.documentElement;
  d.setAttribute('data-view', v === 'cv' ? 'cv' : 'interactive');
  d.setAttribute('lang', l === 'en' ? 'en' : 'es');
})();
