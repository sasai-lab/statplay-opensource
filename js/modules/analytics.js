// Classic script shared by lessons, columns and the independent lab pages.
(() => {
  if (document.documentElement?.dataset?.languageRedirect) return;
  const {gaId, gtmId} = document.currentScript.dataset;
  if (location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;

  const queue = window.dataLayer = window.dataLayer || [];
  const script = document.createElement('script');
  script.async = true;
  if (gtmId) {
    // The container's Google tag owns the automatic page_view. Never also
    // configure gtag.js here, even if a browser blocks or delays GTM.
    // The Initialization trigger runs before the gtm.js event.
    queue.push({sp_measurement_id: gaId});
    queue.push({'gtm.start': Date.now(), event: 'gtm.js'});
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
  } else {
    window.gtag = function () { queue.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
  }
  document.head.append(script);

  function lesson(path) {
    const slug = path.replace(/^\/(?:(?:en|zh|zh-hant)\/)?/, '').replace(/(^|\/)index\.html$/, '$1')
      .replace(/\.html$|\/$/g, '').replace(/^topics\//, '').replaceAll('/', '_');
    return /^[a-z0-9_-]{1,80}$/i.test(slug) ? slug : 'home';
  }
  const page = lesson(location.pathname);
  function send(name, el, control = '', value = '') {
    const section = el?.closest('section[id]')?.id;
    // Always populate all four fields. GTM's data layer retains omitted fields.
    const fields = {
      site_language: document.documentElement.lang,
      lesson_id: page === 'home' && section ? section : page,
      control_id: /^[a-z0-9_-]{1,64}$/i.test(control) ? control : '',
      action_value: String(value)
    };
    if (gtmId) queue.push({event: name, ...fields});
    else window.gtag('event', name, fields);
  }

  const runs = new Set(['ciRun','llnRun','cltRun','cltCompare','ptCiSimRun','simulate_sample','simulate_runs']);
  document.addEventListener('statplay:simulation', e => {
    if (!runs.has(e.target.id)) return;
    if (e.detail === 'start') send('sp_simulation_start', e.target, e.target.id);
    if (e.detail === 'complete') send('sp_simulation_complete', e.target, e.target.id);
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (!e.isTrusted || !el.matches('input[type=range]')) return;
    // Never send arbitrary form content, labels, result text or shared URLs.
    // The high-school statistics examples reuse one slider across units.
    const control = page === 'math' ? el.dataset.spControl || el.id : el.id;
    send('sp_slider_change', el, control, el.valueAsNumber);
  }, true);
  document.addEventListener('click', e => {
    const el = e.target.closest?.('button,a[href],.wb-more summary');
    if (!e.isTrusted || !el || el.disabled || runs.has(el.id)) return;
    if (el.matches('.wb-more summary')) {
      if (!el.parentElement.open) send('sp_lesson_action', el, el.parentElement.matches('.chapter-check') ? 'chapter_check' : 'open_hint');
      return;
    }
    if (el.matches('#wb-controls button[data-option]')) {
      return send('sp_lesson_action', el, el.closest('fieldset').id, el.dataset.option);
    }
    const {siteLang, kind} = el.dataset;
    if (siteLang) return send('sp_language_change', el, 'language', siteLang);
    if (el.id === 'themeToggle') {
      return send('sp_theme_change', el, el.id, document.body.classList.contains('theme-light') ? 'dark' : 'light');
    }
    if (el.matches('.share-btn') && ['dl','url','x','native'].includes(kind)) {
      return send(kind === 'dl' ? 'sp_image_save' : 'sp_share', el, el.dataset.share, kind);
    }
    if (page === 'math') {
      const unit = el.dataset.lesson || el.dataset.spUnit || el.dataset.course;
      if (el.matches('[data-exercise-link]') && el.hash.startsWith('#chapter-')) {
        return send('sp_lesson_action',el,'chapter_select',el.hash.slice(9));
      }
      if (unit && /^[a-z_-]{1,32}$/.test(unit)) return send('sp_lesson_action', el, 'unit_select', unit);
      if (el.matches('button[data-n]') && ['100','400','900'].includes(el.dataset.n)) {
        return send('sp_lesson_action', el, 'sample_size', el.dataset.n);
      }
      // Count the attempt only. Do not send an answer or a grade.
      if (el.matches('button[data-answer]')) return send('sp_lesson_action', el, 'width_question');
    }
    if (page === 'math_partial-derivative' && el.matches('button[data-action]')) {
      const action = el.dataset.action;
      return send(/reset$|^restart$/.test(action) ? 'sp_reset' : 'sp_lesson_action', el, action);
    }
    if (page === 'bayesplay' || page === 'bayesplay_lab-01') {
      const stage = el.dataset.compareStage || el.dataset.updateStep;
      if (['prior','evidence','posterior'].includes(stage)) return send('sp_lesson_action', el, 'update_stage', stage);
    }
    if (el.matches('a[href]')) {
      const target = new URL(el.href, location.href);
      if (target.origin !== location.origin) return;
      const destination = lesson(target.pathname);
      if (el.dataset.review) return send('sp_next_lesson',el,'review','math_'+el.dataset.review);
      if (el.dataset.reviewBack) return send('sp_next_lesson',el,'review_return',el.dataset.reviewBack);
      if (el.matches('#mainNav [data-statplay]') && destination === 'home') {
        return send('sp_next_lesson', el, 'menu', destination);
      }
      if (el.matches('[data-exercise-link]')) {
        if (destination === page && target.hash === '#practice') return send('sp_lesson_action', el, 'unit_select', 'practice');
        return send('sp_next_lesson', el, 'lesson_link', destination);
      }
      if (el.matches('.story-next a,a[rel=next],.lab-page-nav a:last-child[href*="lab-"]')) {
        return send('sp_next_lesson', el, 'next', destination);
      }
      if (destination === page) return;
      if (el.matches('#mainNav a') && ['bayesplay','math'].includes(destination)) {
        return send('sp_next_lesson', el, 'menu', destination);
      }
      if (el.matches('.mp-primary,.bp-primary,.bp-lab-card,.mp-local-nav a,.bp-local-nav a[href*="lab-"],#deeper,.pd-next-card') ||
          (el.matches('.related-topics a,.lab-col-link a') && ['bayesplay','math_partial-derivative'].includes(destination))) {
        return send('sp_next_lesson', el, 'lesson_link', destination);
      }
      return;
    }
    if (!el.matches('button')) return;
    if (/reset$|clear$|^resetData$|^restart$/i.test(el.id)) return send('sp_reset', el, el.id);
    if (el.matches('.preset-btn,.process-step,.command-btn,.lesson-primary') ||
        (el.id && el.closest('main,section[id]') && !el.closest('nav,header,aside'))) {
      send('sp_lesson_action', el, el.id || 'preset');
    }
  }, true);

  const remaining = [25, 50, 75, 90];
  function depth() {
    if (window.scrollY <= 0) return;
    const percent = 100 * (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight;
    while (remaining.length && percent >= remaining[0]) send('sp_scroll_depth', null, 'page', remaining.shift());
    if (!remaining.length) window.removeEventListener('scroll', depth);
  }
  window.addEventListener('scroll', depth, {passive: true});
})();
