import { localize } from './localize.js';
// StatPlay — module: THEME TOGGLE (dark <-> light)
//
// Behaviour:
//   - First visits default to light. URL and saved manual choices win.
//   - `?theme=light` or `?theme=dark` in the URL forces a mode on load.
//   - The #themeToggle button in nav flips the mode and updates the URL
//     query string via history.replaceState so that copy-link also captures
//     the user's preference.
//   - Button label shows the mode it will switch TO when clicked, not the
//     current mode (common UX convention for theme toggles).
//   - Hero canvas stays dark — it's the site's brand. Other canvases are
//     filter-inverted for light mode so neon graphs become dark-on-light.

const themeInitialized = new WeakSet();
export function initTheme(){
  const btn = document.getElementById('themeToggle');
  if(!btn || themeInitialized.has(btn)) return;
  themeInitialized.add(btn);
  function applyTheme(mode, persist = false, updateUrl = false){
    if(mode === 'light') document.body.classList.add('theme-light');
    else document.body.classList.remove('theme-light');
    if(persist) try{ localStorage.setItem('svl_theme', mode); }catch(_){}
    // Text label in the monospace cyberpunk style; shows the target mode so
    // the user can see what they'll get on click.
    //   Currently dark  -> show "LIGHT"  (click to go light)
    //   Currently light -> show "DARK"   (click to go dark)
    btn.textContent = mode === 'light' ? localize('DARK', '深色', "深色") : localize('LIGHT', '浅色', "淺色");
    const targetLabel = document.documentElement.lang === 'en'
      ? (mode === 'light' ? 'Switch to dark theme' : 'Switch to light theme')
      : (mode === 'light' ? localize('暗いテーマに切り替える', "切换到深色模式", "切換到深色模式") : localize('明るいテーマに切り替える', "切换到浅色模式", "切換到淺色模式"));
    btn.setAttribute('aria-label', targetLabel);
    btn.setAttribute('title', targetLabel);
    btn.setAttribute('aria-pressed', mode === 'light' ? 'true' : 'false');
    window.__THEME = mode;
    // Update URL param so shared links carry the theme.
    if(updateUrl) try{
      const u = new URL(location.href);
      u.searchParams.set('theme', mode);
      history.replaceState(null, '', u.toString());
    }catch(_){ /* ignore */ }
    // Ping canvases to redraw — some modules cache gradients/colors.
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new CustomEvent('themechange'));
  }

  // Initial mode: URL param > stored choice (including BayesPlay legacy) > light.
  // An automatic default must not become a saved choice or a URL override.
  function pickInitial(){
    const urlTheme = new URLSearchParams(location.search).get('theme');
    if(urlTheme === 'light' || urlTheme === 'dark') return { mode: urlTheme, persist: true };
    try{
      const saved = localStorage.getItem('svl_theme');
      if(saved === 'light' || saved === 'dark') return { mode: saved, persist: false };
      const legacy = localStorage.getItem('bayesplay-theme');
      if(legacy === 'light' || legacy === 'dark') return { mode: legacy, persist: true };
    }catch(_){}
    return { mode: 'light', persist: false };
  }
  const initial = pickInitial();
  applyTheme(initial.mode, initial.persist);

  btn.addEventListener('click', ()=>{
    applyTheme(document.body.classList.contains('theme-light') ? 'dark' : 'light', true, true);
  });
}
