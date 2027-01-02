// The unprefixed home is the only entry point that negotiates language.
// Run before analytics so a language redirect cannot create a second page view.
(() => {
  if (location.pathname !== '/' || location.hash || navigator.onLine === false) return;
  const routes = {ja: '/', en: '/en/', zh: '/zh/', 'zh-hant': '/zh-hant/'};
  const params = new URLSearchParams(location.search);
  let choice = params.get('lang');
  if (!Object.hasOwn(routes, choice)) {
    // Returning from a Japanese lesson or selecting Japanese must still work
    // when storage is disabled, including on browsers with English as default.
    if (document.referrer && new URL(document.referrer).origin === location.origin) return;
    try { choice = localStorage.getItem('sp:lang'); } catch { /* Storage is optional. */ }
  }
  if (!Object.hasOwn(routes, choice)) {
    choice = 'en';
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const raw of languages) {
      const [language, ...parts] = (raw || '').toLowerCase().split(/[-_]/);
      if (language === 'en' || language === 'ja') { choice = language; break; }
      if (language === 'zh') {
        const traditional = parts.includes('hant') ||
          (!parts.includes('hans') && ['tw','hk','mo'].some(region => parts.includes(region)));
        choice = traditional ? 'zh-hant' : 'zh';
        break;
      }
    }
  }
  if (choice !== 'ja') {
    document.documentElement.dataset.languageRedirect = choice;
    location.replace(routes[choice] + location.search);
  }
})();
