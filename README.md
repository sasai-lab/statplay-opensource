# StatPlay

**[StatPlay 公式サイト / Live site](https://statplay.net/)** · [高校数学](https://statplay.net/math/) · [ベイズ統計](https://statplay.net/bayesplay/) · v4.1.0

2026年12月30日に公開サイトを **https://statplay.net/** に移転しました。旧ドメインのリンクからも各教材を引き続き開けます。新しく共有するときは `statplay.net` のURLをお使いください。

StatPlay moved to **https://statplay.net/** on December 30, 2026. Existing lesson links still work. Please use the new address when sharing lessons.

**JA** | 参考書の数式で止まった——そんな統計学習者のための、直感を取り戻す可視化ラボ。スライダーを動かすと、式の意味が絵で見えてくる。式が見えたら、参考書に戻ってください。
**EN** | A visualization lab for statistics learners who got stuck at the formulas in a textbook. Move a slider and the meaning behind the equation comes into view — then go back to the textbook.

インタラクティブに触って理解する、サイバーパンク調の統計学習ビジュアライザ。
A cyberpunk-themed interactive visualizer for learning statistics by doing.

- バニラ JS + Canvas 2D のみ。ランタイム依存ゼロ / Zero runtime dependencies
- [日本語](https://statplay.net/) · [English](https://statplay.net/en/) · [简体中文](https://statplay.net/zh/) · [繁體中文](https://statplay.net/zh-hant/)
- ダーク（サイバーパンク）& ライトモード対応 / Dark & light theme
- PWA — オフラインで動作 / Works offline
- 検索エンジンが各トピックを個別にインデックスできる per-page 構成（sitemap / hreflang / JSON-LD 付き）

## v4.1.0

- 高校数学と応用問題を含む全49ページを、日本語・英語・簡体字・繁体字で読めるようにしました。目次の25項目から、各言語の図と確認問題を開けます。
- トップではブラウザの優先言語を参照し、対応する言語がなければ英語を表示します。手動で選んだ言語を優先します。
- 二項分布の棒の高さ、正規分布の面積、偏微分の図と操作を見直しました。

All 49 pages are available in four languages. The high school math guide includes 25 activities. The home page follows your language preference, and links to individual lessons keep their language.

## v4.0.4

- 教材ガイドの日英差分を編集元として明示し、トピックページの生成元と公開HTMLを分離。
- 無変更ビルドでファイル時刻を維持し、配布版のPWA更新とアクセシビリティを実ブラウザで確認。
- 任意のオフライン資産が1件取得できなくても、Service Worker全体の更新が止まらないよう修正。

Version 4.0.4 clarifies the editable sources for topic guides and pages, keeps no-op builds stable, and strengthens offline updates and accessibility checks.

## v4.0.3

- MathPlay を StatPlay の中から開ける数学ラボとして追加。偏微分の曲面で点を動かし、2方向の坂から接平面と最小二乗法までたどれます。
- BayesPlay と MathPlay のナビゲーション・フッターを本体に合わせ、公開するラボの登録と検査を整備。
- ベイズの個別ページにあった陽性的中率の誤記を、日英とも 1.94%／92.96% に訂正。

Version 4.0.3 adds MathPlay's interactive partial-derivative lab to StatPlay.
The shared navigation now links to MathPlay. Both Bayes topic pages have corrected positive predictive values.

## v4.0.2

- BayesPlay全7ラボの重複する説明を短くし、操作とグラフを中心に読める構成へ整理。
- 指示調の文言を、山・点・区間がどう変わるかを具体的に伝える説明へ修正。数値やモデルの前提は維持。
- StatPlayのベイズのコーナーとBayesPlayを、既存の関連リンクのスタイルで相互に接続。

Version 4.0.2 streamlines the explanations across all seven BayesPlay labs and describes changes in the graphs in plain language. Related links connect BayesPlay with StatPlay’s Bayes topic.

## v4.0.0

- ベイズ統計を触って学ぶBayesPlayを、StatPlay共通ヘッダーから開ける7つのラボとして公開。
- 成功・失敗による更新、未来の予測、観測数の違い、平均・発生率の推定、縮約をグラフで比較。
- アニメーション中の操作と数値を同期し、区間図の段階表示と狭い分布の描画精度を改善。
- ラボの説明を、具体的な問いと図の変化を中心に整理。
- 公開ページの検索用情報、全依存を含むオフライン対応、CSS・JavaScriptの版管理を追加。専用UI検査と配布物検査をCIに接続。

Version 4.0.0 introduces BayesPlay: seven Japanese-language labs within StatPlay, covering Bayesian updating, prediction, and pooling. It also improves graph behavior, page descriptions, offline support, and release checks.

## v3.15.1

- 共通ヘッダーのテンプレート・ナビ定義・テーマと言語の操作を統一。
- ヘッダー直下の余白を共通化し、縦長の画面でヒーローが広がりすぎる問題を修正。
- 長いセクションが表示されない問題と、狭い画面で表やリンクがはみ出す問題を修正。
- 日英の多変量解析コラムを含め、READMEのページ一覧と開発手順を更新。

This patch unifies the shared header and page spacing, keeps hero sections compact on tall screens, fixes hidden long sections and narrow-screen overflow, and updates the documentation for all 16 topics and 7 columns.

## Demo

ローカル HTTP サーバを立てて `index.html` を開くと確認できます。起動時のビルドやパッケージのインストールは不要です（ES modules を使用するので `file://` 直開きではなく HTTP 配信が必要）。数式表示のKaTeXなど、一部のリソースは外部から読み込みます。アクセス解析については [プライバシーポリシー](privacy.html) を参照してください。

Start a local HTTP server and open `index.html`; no build or package installation is needed. ES modules require HTTP — `file://` won't work. Some resources, including KaTeX for equations, load from external services. See the [privacy policy](en/privacy.html) for analytics details.

```bash
python3 -m http.server 8080
# → http://localhost:8080/
```

GitHub Pages にそのまま置いても動作します（`Settings → Pages → main / root`）。
Also works out of the box on GitHub Pages (`Settings → Pages → main / root`).

## Topics / トピック一覧

| #  | Slug       | JA | EN |
|----|------------|----|----|
| 1  | `stdnorm`  | 標準正規分布 | Standard Normal Distribution |
| 2  | `normal`   | 正規分布と標準化（μ・σ の役割） | Normal Distribution & Standardization |
| 3  | `prob`     | 確率の基本法則（ベン図） | Probability Rules (Venn Diagrams) |
| 4  | `bayes`    | ベイズ定理（陽性的中率） | Bayes' Theorem (Positive Predictive Value) |
| 5  | `morep`    | 二項分布・ポアソン分布・指数分布 | Binomial, Poisson & Exponential Distributions |
| 6  | `clt`      | 中心極限定理 | Central Limit Theorem |
| 7  | `lln`      | 大数の法則 | Law of Large Numbers |
| 8  | `ci`       | 信頼区間（95% の意味） | Confidence Intervals (What 95% Really Means) |
| 9  | `test`     | 仮説検定（p 値・α・棄却域） | Hypothesis Testing (Reject Regions & p-values) |
| 10 | `proptest` | 母比率の検定と推定 | Proportion Testing & Estimation |
| 11 | `dists`    | t 分布・χ² 分布・F 分布 | The Three Test Distributions (t, χ², F) |
| 12 | `chitest`  | カイ二乗検定（適合度・独立性） | Chi-Squared Test (Goodness-of-Fit & Independence) |
| 13 | `anova`    | 分散分析（ANOVA） | One-Way ANOVA |
| 14 | `corr`     | 相関係数（散布図と r） | Correlation (r Through Scatter Plots) |
| 15 | `reg`      | 単回帰分析（最小二乗法） | Simple Linear Regression (OLS Visualized) |
| 16 | `mreg`     | 重回帰分析（いくつかの変数から予測する） | Multiple Regression (Predicting with Several Variables) |

### Columns / コラム

| Slug | JA | EN |
|------|----|----|
| `deviation`         | 偏差値って何？ | What Is Hensachi? — Japan's School Score Is a Rescaled z-Score |
| `birthday`          | 誕生日のパラドックス（23 人で 50% 超え？） | The Birthday Paradox — 23 People, 50%+ Chance |
| `standardization`   | 標準化って何？（「ふつう」を比べる翻訳機） | What Is Standardization? — The Universal Translator for "Normal" |
| `income_prediction` | あなたの年収は、統計でどこまで当てられるか | How Far Can Statistics Predict Your Income? |
| `error_types`       | 第一種・第二種の過誤って何が違うの？ | Type I vs Type II Errors — One 2×2 Table Sorts It Out |
| `se_vs_sd`          | 標準偏差と標準誤差の違い（1 枚の絵で見分ける） | Standard Deviation vs Standard Error — SD and SE in One Picture |
| `multivariate_analysis` | [多変量解析でできること](columns/multivariate_analysis.html) | [What Can Multivariate Analysis Do?](en/columns/multivariate_analysis.html) |

統計表（標準正規分布表 / t 表 / χ² 表 / F 表）は `tables/index.html`（JA）と `en/tables/index.html`（EN）。

### 高校数学 / 数学Bの統計・数学Ⅱの微積分・発展教材

高校数学の目次から4言語で25項目を開けます。`/math/` 配下はライト表示に固定し、StatPlayのテーマ設定は変えません。トップに直接アクセスすると、明示した言語、保存済みの選択、ブラウザの優先言語の順で表示言語を選びます。対応する言語がなければ英語で開きます。教材への直接リンクは指定した言語で開きます。

1. 高校数学と応用問題の共通画面、原稿、復習リンクは [workbooks](content/i18n/workbooks/) で編集します。操作後に表示する文は [workbook.json](content/i18n/widgets/workbook.json)、図と計算は `math/js/` と `js/modules/practice.js` で管理します。
2. `npm run build` で4言語のページを生成します。旧版の `import:mathplay` を実行すると翻訳対応済みのJSとCSSを上書きするため、通常の更新には使いません。
3. `npm run test:mathplay:ui` と `npm run test:localization` で画面、操作、言語の切り替えを確認します。

### 図で確かめる、12の問い

[高校数学の目次](math/index.html#practice) は、統計と確率、関数と微積分、応用と発展の3分野です。高校数学8問は最初の2分野に、StatPlayの集計・標本調査2問とベイズ統計の応用2問は「応用と発展」に配置しています。授業で直接開けるように各問にURLがあります。後半4問の公開先は `practice/`、`bayesplay/umbrella.html`、`bayesplay/runs.html` です。操作部品とスタイルは `math/js/exercise.js` と `math/css/exercise.css` を共用します。後半4問ではStatPlayのテーマを選べます。

各言語のトピックとトップの実験には、`content/topics.json` の `math_review` を登録した単元だけ「高校数学で復習」を表示します。たとえば `/topics/ci.html` から `/math/?from=ci#interval` に進むと、教材の冒頭と末尾から信頼区間に戻れます。トップの実験からは `from=hub-ci` とし、戻り先は `/#ci` になります。戻り先は登録済みの単元に限ります。

新規の教材は `content/topics.json` に登録します。StatPlayの2問はトップの「参考書のどこで止まった？」から、ベイズ統計の応用2問はベイズ統計の目次と予測のラボから開けます。ベイズ統計の番号付きナビゲーションには多言語版のある7ラボを載せています。統合後の操作テストは `npm run test:mathplay:ui`、配布版の計測テストは `npm run minify && npm run test:analytics` です。

### ベイズ統計 / BayesPlay

成功・失敗を加えると分布はどう変わるか。更新後の不確実性は、次の結果にどう表れるか。[BayesPlay](bayesplay/README.md)では、更新・予測・縮約を7つのラボで試せます。StatPlayとヘッダー、About、テーマ設定を共有し、ラボ本文は日本語です。

[BayesPlayを開く](https://statplay.net/bayesplay/)。ローカルでは `http://localhost:8080/bayesplay/index.html` から確認できます。Lab 07は部分プーリングの概念図で、階層モデルの事後分布を計算するものではありません。

BayesPlay is a Japanese-language set of seven labs for Bayesian updating, prediction, and shrinkage. It shares StatPlay's header and theme settings. It is available on the live site and locally. Lab 07 illustrates partial pooling; it does not fit a full hierarchical model.

## Project Structure / プロジェクト構成

```
index.html                    Hub page / ハブページ
about.html  en/about.html      About page (JA / EN)
privacy.html  en/privacy.html  Privacy policy (JA / EN)
topics/<slug>.html             Per-topic pages (JA) × 16
en/topics/<slug>.html          Per-topic pages (EN) × 16
columns/<slug>.html            Columns (JA) × 7
en/columns/<slug>.html         Columns (EN) × 7
tables/index.html              Statistical tables (JA)
en/tables/index.html           Statistical tables (EN)
bayesplay/                     Bayesian statistics labs (JA)
  index.html                   Lab overview and interactive update example
  lab-01.html … lab-07.html    Seven labs
  README.md                    Setup, features, and model assumptions
css/
  stat_cyber.css               Stylesheet (dark + light) / スタイルシート
  multivariate.css             Multivariate column styles
js/
  main.js                      Entry point (type="module") / エントリポイント
  utils.js                     Shared utilities ($, TAU, normCDF, drawGrid, …)
  katex-render.js              KaTeX math rendering
  modules/
    ├── Topics ────────────────────────────────────
    stdnorm.js  normal.js  prob.js  bayes.js  morep.js
    clt.js  lln.js  ci.js  htest.js  proptest.js
    dist.js  dist_t.js  dist_chi2.js  dist_f.js
    chitest.js  chitest_common.js  chitest_gof.js  chitest_independence.js
    anova.js  corr.js  reg.js  mreg.js  errs.js  descriptive.js
    ├── Columns ───────────────────────────────────
    deviation.js  birthday.js  income_prediction.js  error_types.js  se_vs_sd.js
    multivariate.js  multivariate-model.js  multivariate-pca.js
    multivariate-hero.js  multivariate-motion.js  multivariate-i18n.js
    ├── UI / Infra ────────────────────────────────
    hero.js  theme.js  prefs.js  nav.js  toc.js  anchor.js
    reveal.js  autorun.js  scrolltop.js  tables.js  graphDrag.js
    a11y.js  pwa.js  version.js  lang.js  share.js  urlParams.js
    site-shell.js  column-shell.js   Shared navigation, preferences, and column controls
content/
  topics.json                  Master metadata for all topics & columns (single source of truth)
  hub.html                     Shared hub with lesson slots in catalog order
  share-cards.json             Generated mapping of page paths to social images
  lessons/<slug>/              One template and four localized copies per experiment
  partials/                     Reusable content blocks injected at build time
    column_header.html         Shared header template for every page
scripts/
  build_topics.py              Per-topic build (pages + sitemap.xml + robots.txt + sw.js slugs)
  site_routes.py               Public language URLs, menu destinations and sitemap entries
  lesson.py                    Shared lesson compiler and translation checks
  build_columns.py             JA / EN multivariate column build
  social/cards.mjs             Localized image headlines, routes and chart choices
  social/draw.mjs              1200 × 630 social card illustrations
  site_header.py               Shared header assembly from topics.json + template
  bump_version.py              Version bump (package.json + version.js)
  minify.mjs                   Minify JS/CSS into dist/
  test_routing.mjs             jsdom: routing / SEO / structure
  test_math.mjs                jsdom: math-function precision
  test_a11y_map.mjs  test_a11y_canvas.mjs  test_a11y_aria.mjs   jsdom a11y checks
  test_content_guards.mjs      jsdom: prose-tone regression guards
  test_cf_function.mjs         CloudFront viewer-request function tests
  test_site_shell.mjs          Shared navigation, language, theme, and production links
  test_multivariate_*.mjs      Multivariate math, motion, and controls
  test_seo.py                  Metadata, sitemap, and internal links
  test_layout.mjs              Playwright: computed-CSS layout tests
  test_a11y.mjs                axe-core accessibility scan
  test_e2e.mjs                 Playwright end-to-end smoke tests
  publish_opensource.sh        Push a release to the public repo
icons/                         PWA icons (192 / 512 / maskable)
sw.js                          Service Worker (precache + runtime cache)
manifest.webmanifest           PWA manifest
sitemap.xml  robots.txt        Updated by build_topics.py
```

## Development / 開発

以下は開発用リポジトリの手順です。OSSリポジトリでは表示用のソースを公開しており、ビルド・検証用スクリプトは含めていません。

The commands below apply to the development repository. The OSS repository contains the site source for local viewing, without the internal build and test scripts.

ヘッダーは `content/partials/column_header.html` と `content/topics.json` を編集し、`scripts/build_topics.py` で各ページへ反映します。ヘッダーの編集箇所は、この共通テンプレートと定義ファイルです。ヘッダーの高さと本文までの余白は `css/stat_cyber.css` の共通変数で管理します。

Edit the shared header template and metadata, then rebuild to update every page. Header height and content spacing are defined centrally in `css/stat_cyber.css`.

```bash
# Install development dependencies (not required just to view the site)
npm ci
python3 -m pip install beautifulsoup4 lxml
npx playwright install chromium

# Dev server (ES modules require HTTP)
python3 -m http.server 8080

# Lint
npm run lint

# Only when changing headlines, routes or graphics in scripts/social/
npm run cards              # refresh og/*.png and content/share-cards.json

# Build (per-topic pages + sitemap + robots + content-derived SW cache)
npm run build
# If `python` is unavailable: python3 scripts/build_topics.py
python3 scripts/build_topics.py --check  # detect stale generated files without writing

# Local review of the built site and all social images
npm run minify
python3 scripts/preview_experiments.py  # http://127.0.0.1:4173/review.html
# Restart the preview after rebuilding. The review page is absent from dist/.

# Tests
npm run test              # routing, math, a11y maps, content, shared shell, and SEO
npm run test:layout       # Playwright layout tests
npm run test:a11y         # axe-core accessibility scan
npm run test:e2e          # Playwright end-to-end smoke tests
npm run test:bayesplay    # BayesPlay math and browser checks

# Full CI pipeline (lint, build, math, layout, a11y, E2E, BayesPlay, production output)
npm run ci
# If pages were built with a specific domain, verify that exact build before deploying
npm run verify:built

# Production build (build + minify → dist/)
npm run build:prod
npm run test:analytics    # Recheck all HTML under dist/ without sending analytics
node scripts/test_site_shell.mjs --dist   # Check production links and draft exclusion

# Version bump
npm run bump              # auto-detect level from commit messages
npm run bump -- --level patch   # explicit level
```

配布版の JS・CSS は `assets/<アプリ版>-<内容ハッシュ>/` に出力されます。公開時にはこのディレクトリを先に転送し、続いて HTML と Service Worker を更新します。過去のディレクトリは旧タブの遅延読み込みに使うため保持します。

### GA4 のページビュー

ページビューと教材の操作を、登録済みのGoogle タグ マネージャー（GTM）を通してGA4に送ります。取り込み用JSON、イベント一覧、公開前の検証方法、直接送信に戻す手順は[Google タグ マネージャーの設定](scripts/gtm/README.md)にまとめています。

新しい教材やコラムは従来どおりカタログに登録します。個別のタグは不要です。全言語の生成後に `scripts/build_analytics.py` が各ページへ `js/modules/analytics.js` を追加します。測定IDは `--ga-id`、環境変数 `GA_MEASUREMENT_ID`、`content/topics.json` の公開設定 `ga_measurement_id` の順で決まります。別のIDでビルドするときは検証時にも同じ環境変数を設定してください。ローカルの開発サーバー（localhost、127.0.0.1、[::1]）ではGoogleタグを読み込みません。

`npm run test:dist` はサイトマップと配布先のHTMLを照合し、サイトマップ外のページも含めてChromiumで検査します。Googleの所有権確認ファイルと転送専用ページは除きます。テストでは外部通信を遮断し、読み込み数、測定先、初回の自動ページビュー設定、送信先への接続ポリシーを確認します。公開後の実データの受信はGA4のリアルタイムで確認してください。

Requires Node >= 20 and Python 3 for builds and SEO checks. Dev dependencies: `eslint`, `jsdom`, `@playwright/test`, `@axe-core/playwright`, `terser`, `clean-css-cli`, `beautifulsoup4`, and `lxml`.

### 翻訳と例題の変更

[翻訳の編集箇所と4言語の確認方法](content/i18n/README.md) に、教材別の原稿、例題の数値、操作後の表示と差分レビューの手順をまとめています。

### Adding a lesson or column

Register topics, columns, navigation and published experiences in `content/topics.json`. A new topic also needs a lazy widget entry in `js/main.js`. The public URL map is built by `scripts/site_routes.py`. Each translation keeps its own canonical URL. Light and dark use the same HTML. The privacy pages have language links and stay out of the sitemap.

All 16 experiments use `content/lessons/<slug>/section.html` and a shared `messages.json` file. Edit the four translations together for headings, instructions, labels and runtime messages. The hub source is `content/hub.html`. Keep its lesson slots in catalog order. All four hubs and the 64 individual topic pages are generated files. See [the editing guide](content/lessons/README.md).

Source-backed columns declare `styles`, `module`, `body_class` and `source_dependencies` in the catalog. Common site strings and translated catalog data use `content/zh-Hans.json` and `content/zh-Hant.json`. The guide exceptions file documents why a dedicated lesson differs from its hub.

Run `npm run build` and `npm run ci` before proposing a release. `scripts/public_files.mjs` defines what may enter `dist/`; an unregistered root file stops packaging. CI and deployment both test generated pages. Deployment builds with the production domain before running `verify:built`.

The Service Worker cache key follows content. Its first install requires the hub shell and eagerly imported modules, then caches other lessons independently; a failed optional asset no longer aborts the entire update. The builder stages intermediate output in memory and writes only changed final files; a no-op build must preserve `sw.js`, sitemap and page mtimes.

---

## License & Copyright

© 2026 Sasai Lab

Sasai Lab’s original code, design, lessons, columns and illustrations are licensed under [CC BY-NC 4.0](LICENSE). You can show figures in noncommercial classes, adapt or translate lessons, and share them with students without asking permission. Credit Sasai Lab, link to the material and license, and indicate any changes. For commercial use, contact Sasai Lab.

非営利の授業・勉強会では、図の転載、教材の翻訳・編集、受講者への配布ができます。出典とライセンスへのリンク、変更した場合はその旨を添えてください。営利目的の利用は個別にご相談ください。

Third-party material retains its own terms. StatPlay loads [KaTeX](https://github.com/KaTeX/KaTeX/tree/v0.16.22) from a CDN. Its upstream notices apply to the renderer and fonts. Data and references have their own sources, including [Japan’s Basic Survey on Wage Structure](https://www.mhlw.go.jp/toukei/itiran/roudou/chingin/kouzou/z2023/) and [Anscombe’s quartet](https://doi.org/10.1080/00031305.1973.10478966). Development dependencies retain their package licenses.

Created with AI assistance. Sasai Lab directed the educational design, selection of examples and review.
