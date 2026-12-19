# 16教材を4言語で編集する

各教材のフォルダ名は `content/topics.json` の `slug` に合わせます。信頼区間なら [ci](ci/) です。トップと個別ページのどちらも同じテンプレートから生成します。

| 変更したい箇所 | 編集するファイル |
|---|---|
| 実験パネル、解説の順番、数式、スライダーの範囲 | 各教材の `section.html` |
| 見出し、説明、読み上げ、ボタン、グラフの文言 | 同じフォルダの `ja.json`、`en.json`、`zh-Hans.json`、`zh-Hant.json` |
| 標本の生成、計算、アニメーション | `js/main.js` から読み込む `js/modules/` の該当ファイル |
| トップの共通部分、教材の挿入位置 | `content/hub.html` |
| 検索用タイトル、導入文、関連リンクとナビゲーション | `content/topics.json` と共通の中国語辞書 |
| 正規URL、別名、言語の対応関係 | 開発用の `scripts/site_routes.py` |

## 原稿を直す

1. 例として信頼区間のガイドを変える場合、[テンプレート](ci/section.html)の `{{axis}}` を探し、[日本語原稿](ci/ja.json)の `axis` を編集します。同じ意味のままならキーを維持します。意味が変わった場合はほかの3言語も見直します。
2. 文章中の記号は自動でエスケープされます。`Html` で終わるキーだけ、許可した強調、改行、下付きなどのタグを使えます。リンク先や操作用のIDはテンプレート側に置きます。
3. 操作後のメッセージは `messages` に置き、JSから `lessonText('clt', 'average', { n })` の形で参照します。`{n}` などの変数名を4言語でそろえると、言語ごとに語順を変えられます。表示中の言語の辞書だけをHTMLに含めます。
4. 数式を変えたら、中国語版のオフライン表示に使う `content/zh-mathml.json` も確認します。

## トップと個別ページの違いを表す

- 通常は構造と原稿を共用します。`data-view="hub"` はトップ、`data-view="detail"` は個別ページだけに出ます。`{{tagHub|tag}}` は同じ要素の文面だけを切り替えます。
- 特定の言語だけの補足には `data-only="en"` などの対象言語を指定します。複数の言語は空白で区切ります。
- 表示位置が違う共通パネルは `data-block` で一度だけ定義します。対応する `<template data-insert="…"></template>` が各表示で1つだけ残るようにします。[二項分布などのデモ](morep/section.html)と[カイ二乗検定の公式](chitest/section.html)が例です。
- `data-related` は関連リンクの挿入位置です。各教材に1つ置きます。ガイドを意図的に変える場合は、`content/topic_guide_overrides.json` に分類と理由だけを記録します。
- 個別ページか教材内のアンカー付きトップで言語を変えると、変更済みのスライダーと選択リスト、アンカーを引き継ぎます。乱数標本や再生途中の状態はリセットされます。

## 開発リポジトリでの確認

新しい教材はカタログ順に `content/hub.html` へ `<!-- lesson:slug -->` を1つ置き、`js/main.js` に実験モジュールを登録します。言語別のトップと `topics/` は生成物です。公開用の静的リポジトリにはビルドスクリプトは含まれません。

```sh
npm run build
npm run build -- --check
python3 scripts/test_topic_builder.py
python3 scripts/test_topic_guides.py
python3 scripts/test_seo.py
npm run ci
```
