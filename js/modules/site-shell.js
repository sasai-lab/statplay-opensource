// Lightweight shell: no StatPlay chart modules are imported here.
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
  back.textContent = '← StatPlayの「'+labels[slug]+'」に戻る';
  back.href = source.startsWith('hub-') ? '/#'+slug : '/topics/'+slug+'.html';
  main.prepend(back);
  (main.querySelector('#reading') || main).append(back.cloneNode(true));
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
