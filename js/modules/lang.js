// Use an explicit choice next time the reader visits the unprefixed home.
function persistLangChoice(lang){
  try { localStorage.setItem('sp:lang', lang); } catch(_) {}
}

// Keep the static links canonical. Carry only the active lesson's range
// settings on an explicit switch, never unrelated query strings or free text.
function lessonLanguageURL(href) {
  const target = new URL(href);
  const anchor = document.getElementById(window.location.hash.slice(1));
  const lesson = anchor?.closest('section[data-messages]') ||
    document.querySelector('body.topic-page section[data-messages]');
  if (target.origin !== window.location.origin) return href;
  if (document.body.matches('.mp-home,.math-lab-page')) {
    const fragment = window.location.hash.slice(1);
    if (anchor || [...document.querySelectorAll('[data-guide],[data-outline]')].some(
      item => item.dataset.guide === fragment || item.dataset.outline === fragment
    )) target.hash = fragment;
    const source = new URLSearchParams(window.location.search).get('from');
    const labels = document.querySelector('main[data-review-sources]')?.dataset.reviewSources;
    if (source && labels && Object.hasOwn(JSON.parse(labels), source.replace(/^hub-/, ''))) {
      target.searchParams.set('from', source);
    }
    return target.href;
  }
  if (!lesson) return href;
  if (lesson.contains(anchor)) target.hash = window.location.hash;
  for (const input of lesson.querySelectorAll('input[type="range"][id], select[id]')) {
    // Browsers normalize range values (e.g. "1.0" becomes "1").
    const changed = input.tagName === 'SELECT'
      ? input.value !== ([...input.options].find(option => option.defaultSelected) || input.options[0])?.value
      : input.valueAsNumber !== Number(input.defaultValue);
    if (changed) target.searchParams.set(input.id, input.value);
  }
  return target.href;
}

const langInitialized = new WeakSet();
export function initLang(){
  const htmlLang = document.documentElement.lang || 'ja';
  window.__LANG = htmlLang === 'zh-Hant' ? 'zh-hant' : htmlLang === 'zh-Hans' ? 'zh' : htmlLang === 'en' ? 'en' : 'ja';

  // Apply option text for current language
  document.querySelectorAll('option[data-ja][data-en]').forEach(op=>{
    const t=op.getAttribute(htmlLang==='en'?'data-en':'data-ja');
    if(t!=null) op.textContent=t;
  });

  // Set lang-en class for CSS data-lang visibility rules
  if(htmlLang==='en') document.body.classList.add('lang-en');

  const links = [...document.querySelectorAll('[data-site-lang]')];
  if (links.length) {
    links.forEach(link => {
      if (langInitialized.has(link)) return;
      langInitialized.add(link);
      const href = link.href;
      link.addEventListener('click', () => {
        persistLangChoice(link.dataset.siteLang);
        link.href = lessonLanguageURL(href);
      });
    });
    return;
  }
  const btn=document.getElementById('langToggle');
  if(!btn || langInitialized.has(btn)) return;
  langInitialized.add(btn);

  // Hub pages: navigate to other language hub
  btn.textContent=htmlLang==='en'?'日本語':'EN';
  btn.addEventListener('click',()=>{
    if(htmlLang==='en'){
      persistLangChoice('ja');
      window.location.href='/';
    } else {
      persistLangChoice('en');
      window.location.href='en/index.html';
    }
  });

  // Initial redraw
  window.dispatchEvent(new Event('resize'));
  document.querySelectorAll('input[type="range"],select').forEach(el=>{
    try{el.dispatchEvent(new Event('input',{bubbles:true}));}catch(_){}
  });
}
