// Runs as the first body child, before module scripts and the first paint.
// Keep the priority order in sync with theme.js: URL > saved choice > light.
(() => {
  const valid = value => value === 'light' || value === 'dark';
  let mode = new URLSearchParams(location.search).get('theme');
  if (!valid(mode)) {
    try {
      mode = localStorage.getItem('svl_theme');
      if (!valid(mode)) mode = localStorage.getItem('bayesplay-theme');
    } catch (_) { /* Storage may be unavailable. */ }
  }
  document.body.classList.toggle('theme-light', mode !== 'dark');
})();
