// Lightweight shell: no StatPlay chart modules are imported here.
import { msg } from './strings-general.js';
import { initPrefs } from './prefs.js';
import { initNav } from './nav.js';
import { initLang } from './lang.js';
import { initTheme } from './theme.js';
import { initVersion } from './version.js';
import { initPwa } from './pwa.js';

function showReviewReturn() {
  const main = document.querySelector('main[data-review-sources]');
  const source = new URLSearchParams(location.search).get('from');
  if (!main || !source) return;
  const labels = JSON.parse(main.dataset.reviewSources);
  const slug = source.replace(/^hub-/, '');
  if (!Object.hasOwn(labels,slug)) return;
  const back = document.createElement('a');
  back.className = 'mp-review-back';
  back.dataset.reviewBack = slug;
  const home = document.querySelector('#mainNav [data-statplay]')?.pathname || '/';
  const topic = home+'topics/'+slug+'.html';
  back.textContent = msg('math.back', {label: labels[slug]});
  back.href = source.startsWith('hub-') ? home+'#'+slug : topic;
  main.prepend(back);
  // A return to a hub section also covers its standalone topic link.
  const bridge = main.querySelector('.wb-bridge a[href]');
  if (bridge && bridge.origin === location.origin && bridge.pathname === topic) {
    bridge.parentElement.hidden = true;
  }
  const bottom = back.cloneNode(true);
  bottom.classList.add('mp-return-end');
  (main.querySelector('#reading') || main).append(bottom);
}

const siteShellInitialized = new WeakSet();
export function initSiteShell() {
  if (siteShellInitialized.has(document)) return;
  siteShellInitialized.add(document);
  showReviewReturn();
  initPrefs();
  initNav();
  initLang();
  initTheme();
  initVersion();
  initPwa();
}
initSiteShell();
