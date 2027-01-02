// StatPlay - Service Worker
// Cache-first for exact-version static assets; build derives the cache key from content.
const CACHE = 'sp-v4.1.0-14e704981d48';
const EXPERIENCE_ASSETS = ["./bayesplay/", "./bayesplay/css/bayesplay.css", "./bayesplay/css/site-shell.css", "./bayesplay/index.html", "./bayesplay/js/i18n.js", "./bayesplay/js/main.js", "./bayesplay/js/math/beta.js", "./bayesplay/js/math/gamma.js", "./bayesplay/js/math/normal.js", "./bayesplay/js/math/pooling.js", "./bayesplay/js/modules/beta-binomial.js", "./bayesplay/js/modules/gamma-poisson.js", "./bayesplay/js/modules/hero.js", "./bayesplay/js/modules/hierarchical-bayes.js", "./bayesplay/js/modules/likelihood-strength.js", "./bayesplay/js/modules/normal-normal.js", "./bayesplay/js/modules/shrinkage.js", "./bayesplay/js/modules/update-comparison.js", "./bayesplay/js/ui/graph-motion.js", "./bayesplay/js/ui/group-plot.js", "./bayesplay/lab-01.html", "./bayesplay/lab-02.html", "./bayesplay/lab-03.html", "./bayesplay/lab-04.html", "./bayesplay/lab-05.html", "./bayesplay/lab-06.html", "./bayesplay/lab-07.html", "./bayesplay/runs.html", "./bayesplay/umbrella.html", "./en/bayesplay/", "./en/bayesplay/index.html", "./en/bayesplay/lab-01.html", "./en/bayesplay/lab-02.html", "./en/bayesplay/lab-03.html", "./en/bayesplay/lab-04.html", "./en/bayesplay/lab-05.html", "./en/bayesplay/lab-06.html", "./en/bayesplay/lab-07.html", "./en/bayesplay/runs.html", "./en/bayesplay/umbrella.html", "./en/math/", "./en/math/area.html", "./en/math/decay.html", "./en/math/draw.html", "./en/math/index.html", "./en/math/outlier.html", "./en/math/partial-derivative.html", "./en/math/slope.html", "./en/math/tails.html", "./en/math/variance.html", "./en/math/z-table.html", "./en/practice/", "./en/practice/index.html", "./en/practice/sampling.html", "./math/", "./math/area.html", "./math/css/exercise.css", "./math/css/footer.css", "./math/css/math-lab.css", "./math/css/site.css", "./math/decay.html", "./math/draw.html", "./math/index.html", "./math/js/activities.js", "./math/js/calculus.js", "./math/js/exercise.js", "./math/js/explore.js", "./math/js/lessons.js", "./math/js/localize.js", "./math/js/mathplay-preview.js", "./math/js/partial-derivative-model.js", "./math/js/partial-derivative.js", "./math/js/utils.js", "./math/outlier.html", "./math/partial-derivative.html", "./math/slope.html", "./math/tails.html", "./math/variance.html", "./math/z-table.html", "./practice/", "./practice/index.html", "./practice/sampling.html"];
const ASSET_VERSION = '4.1.0';
const COLUMN_SLUGS = ["deviation", "birthday", "standardization", "income_prediction", "error_types", "se_vs_sd", "multivariate_analysis"];
const TOPIC_SLUGS = /* __TOPIC_SLUGS__ */ ["stdnorm", "normal", "prob", "bayes", "morep", "clt", "lln", "ci", "test", "proptest", "dists", "chitest", "anova", "corr", "reg", "mreg"];
const MODULE_FILES = ["a11y.js", "analytics.js", "anchor.js", "anova.js", "autorun.js", "bayes.js", "birthday.js", "chitest.js", "chitest_common.js", "chitest_gof.js", "chitest_independence.js", "ci.js", "clt-plot.js", "clt.js", "column-shell.js", "corr.js", "descriptive.js", "deviation.js", "dist.js", "dist_chi2.js", "dist_f.js", "dist_t.js", "error_types.js", "errs.js", "example-data.js", "first-lab.js", "graphDrag.js", "hero.js", "home-language.js", "htest.js", "income_prediction.js", "lang.js", "lesson-animation.js", "lesson-drawing.js", "lln.js", "localize.js", "morep.js", "mreg.js", "multivariate-hero.js", "multivariate-i18n.js", "multivariate-model.js", "multivariate-motion.js", "multivariate-pca.js", "multivariate.js", "nav.js", "normal.js", "practice.js", "prefs.js", "prob.js", "proportion-simulation.js", "proptest.js", "pwa.js", "reg.js", "reveal.js", "scrolltop.js", "se_vs_sd.js", "share.js", "site-shell.js", "stdnorm.js", "strings-bayes.js", "strings-columns.js", "strings-general.js", "strings-multivariate.js", "strings-workbook.js", "tables.js", "theme-bootstrap.js", "theme.js", "toc.js", "urlParams.js", "version.js"];
const CORE_MODULE_FILES = ["theme-bootstrap.js", "home-language.js", "prefs.js", "first-lab.js", "hero.js", "reveal.js", "nav.js", "autorun.js", "share.js", "urlParams.js", "lang.js", "theme.js", "graphDrag.js", "anchor.js", "a11y.js", "toc.js", "scrolltop.js", "version.js", "pwa.js", "tables.js", "strings-general.js"];
const CSS_FILES = ["./css/multivariate.css", "./css/stat_cyber.css"];
const ZH_ASSETS = ["./zh-hant/", "./zh-hant/about.html", "./zh-hant/bayesplay/", "./zh-hant/bayesplay/index.html", "./zh-hant/bayesplay/lab-01.html", "./zh-hant/bayesplay/lab-02.html", "./zh-hant/bayesplay/lab-03.html", "./zh-hant/bayesplay/lab-04.html", "./zh-hant/bayesplay/lab-05.html", "./zh-hant/bayesplay/lab-06.html", "./zh-hant/bayesplay/lab-07.html", "./zh-hant/columns/birthday.html", "./zh-hant/columns/deviation.html", "./zh-hant/columns/error_types.html", "./zh-hant/columns/income_prediction.html", "./zh-hant/columns/multivariate_analysis.html", "./zh-hant/columns/se_vs_sd.html", "./zh-hant/columns/standardization.html", "./zh-hant/manifest.webmanifest", "./zh-hant/privacy.html", "./zh-hant/tables/index.html", "./zh-hant/topics/anova.html", "./zh-hant/topics/bayes.html", "./zh-hant/topics/chitest.html", "./zh-hant/topics/ci.html", "./zh-hant/topics/clt.html", "./zh-hant/topics/corr.html", "./zh-hant/topics/dists.html", "./zh-hant/topics/lln.html", "./zh-hant/topics/morep.html", "./zh-hant/topics/mreg.html", "./zh-hant/topics/normal.html", "./zh-hant/topics/prob.html", "./zh-hant/topics/proptest.html", "./zh-hant/topics/reg.html", "./zh-hant/topics/stdnorm.html", "./zh-hant/topics/test.html", "./zh/", "./zh/about.html", "./zh/bayesplay/", "./zh/bayesplay/index.html", "./zh/bayesplay/lab-01.html", "./zh/bayesplay/lab-02.html", "./zh/bayesplay/lab-03.html", "./zh/bayesplay/lab-04.html", "./zh/bayesplay/lab-05.html", "./zh/bayesplay/lab-06.html", "./zh/bayesplay/lab-07.html", "./zh/columns/birthday.html", "./zh/columns/deviation.html", "./zh/columns/error_types.html", "./zh/columns/income_prediction.html", "./zh/columns/multivariate_analysis.html", "./zh/columns/se_vs_sd.html", "./zh/columns/standardization.html", "./zh/manifest.webmanifest", "./zh/privacy.html", "./zh/tables/index.html", "./zh/topics/anova.html", "./zh/topics/bayes.html", "./zh/topics/chitest.html", "./zh/topics/ci.html", "./zh/topics/clt.html", "./zh/topics/corr.html", "./zh/topics/dists.html", "./zh/topics/lln.html", "./zh/topics/morep.html", "./zh/topics/mreg.html", "./zh/topics/normal.html", "./zh/topics/prob.html", "./zh/topics/proptest.html", "./zh/topics/reg.html", "./zh/topics/stdnorm.html", "./zh/topics/test.html", "./zh-hant/bayesplay/runs.html", "./zh-hant/bayesplay/umbrella.html", "./zh-hant/math/", "./zh-hant/math/area.html", "./zh-hant/math/decay.html", "./zh-hant/math/draw.html", "./zh-hant/math/index.html", "./zh-hant/math/outlier.html", "./zh-hant/math/partial-derivative.html", "./zh-hant/math/slope.html", "./zh-hant/math/tails.html", "./zh-hant/math/variance.html", "./zh-hant/math/z-table.html", "./zh-hant/practice/", "./zh-hant/practice/index.html", "./zh-hant/practice/sampling.html", "./zh/bayesplay/runs.html", "./zh/bayesplay/umbrella.html", "./zh/math/", "./zh/math/area.html", "./zh/math/decay.html", "./zh/math/draw.html", "./zh/math/index.html", "./zh/math/outlier.html", "./zh/math/partial-derivative.html", "./zh/math/slope.html", "./zh/math/tails.html", "./zh/math/variance.html", "./zh/math/z-table.html", "./zh/practice/", "./zh/practice/index.html", "./zh/practice/sampling.html"];
const ASSETS = [
  ...ZH_ASSETS,
  ...EXPERIENCE_ASSETS,
  './',
  './en/',
  ...CSS_FILES,
  './js/main.js',
  './js/utils.js',
  './js/katex-render.js',
  ...MODULE_FILES.map(f => `./js/modules/${f}`),
  './stat_cyber_og.png',
  './manifest.webmanifest',
  './LICENSE',
  './sitemap.xml',
  './robots.txt',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon.svg',
  ...TOPIC_SLUGS.flatMap(s => [`./topics/${s}.html`, `./en/topics/${s}.html`]),
  ...COLUMN_SLUGS.flatMap(s => [`./columns/${s}.html`, `./en/columns/${s}.html`]),
  './about.html',
  './en/about.html',
  './privacy.html',
  './en/privacy.html',
  './tables/index.html',
  './en/tables/index.html'
];
// The hub's static import graph is required for an offline opening. Other
// lessons are cached independently: one missing optional asset must not abort
// a Service Worker update or discard all the other offline lessons.
const CORE_ASSETS = [
  './', './en/', './zh/', './zh-hant/', './js/modules/localize.js',
  './css/stat_cyber.css', './js/main.js', './js/utils.js',
  ...CORE_MODULE_FILES.map(f => `./js/modules/${f}`)
];
const coreSet = new Set(CORE_ASSETS);
const OPTIONAL_ASSETS = ASSETS.filter(url => !coreSet.has(url));
const ASSET_BASE = './';
function cacheRequest(url){
  return new Request(/\.(js|css)$/.test(url) ? `${ASSET_BASE}${url.slice(2)}?v=${ASSET_VERSION}` : url, {cache: 'reload'});
}

function matchCurrentFirst(request){
  return caches.open(CACHE).then(cache => cache.match(request))
    .then(hit => hit || caches.match(request));
}

self.addEventListener('install', (e) => {
  // Reload bypasses the HTTP cache, including previously immutable assets.
  e.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.addAll(CORE_ASSETS.map(cacheRequest));
    let next = 0;
    await Promise.all(Array.from({length: 8}, async () => {
      while(next < OPTIONAL_ASSETS.length){
        const url = OPTIONAL_ASSETS[next++];
        try{ await cache.add(cacheRequest(url)); }
        catch(err){ console.warn('[statplay] optional offline asset unavailable:', url, err); }
      }
    }));
    await self.skipWaiting();
  }));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => {
      // A lesson already open under the previous worker may lazy-load its
      // versioned JS/CSS after going offline. Keep one prior StatPlay cache.
      const old = keys.filter(k => k.startsWith('sp-v') && k !== CACHE);
      const previous = old.at(-1);
      return Promise.all(old.filter(k => k !== previous).map(k => caches.delete(k)));
    }).then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  const isLocal = url.origin === self.location.origin;
  const isCDN = url.hostname === 'cdn.jsdelivr.net';
  if(!isLocal && !isCDN) return;
  const isNav = req.mode === 'navigate'
    || url.pathname.endsWith('.html')
    || url.pathname.endsWith('/');
  if(isNav){
    // Network-first for HTML — always show latest content.
    e.respondWith(
      fetch(req).then(res => {
        if(res && res.status === 200){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(async () => {
        // Older bookmarks still work offline. Only the canonical home is cached.
        if(isLocal && (url.pathname === '/ja.html' || /^\/(?:(?:en|zh|zh-hant)\/)?(?:index\.html)?$/.test(url.pathname))){
          const home = url.pathname.replace(/(?:ja|index)\.html$/, '');
          return await matchCurrentFirst(new URL(home, self.location.href).href) || Response.error();
        }
        const exact = await matchCurrentFirst(req);
        if(exact) return exact;
        if(isLocal && url.search){
          const relative = '.' + url.pathname;
          const html = relative.endsWith('/') ? relative+'index.html' : relative;
          if(html.endsWith('.html') && ASSETS.includes(html)){
            return await matchCurrentFirst(new URL(html,self.location.href).href) || Response.error();
          }
        }
        return Response.error();
      })
    );
  } else {
    // Cache-first for static assets (CSS/JS/images).
    e.respondWith(
      matchCurrentFirst(req).then(hit => {
        if(hit) return hit;
        return fetch(req).then(res => {
          if(!res || res.status !== 200 || res.type === 'opaque') return res;
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
          return res;
        }).catch(() => Response.error());
      })
    );
  }
});
