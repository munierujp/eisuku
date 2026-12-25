# えいすくのNuxt検証版

[移行方針を検討するための試作](https://github.com/munierujp/eisuku/issues/52)です。現行版と同じ劇場JSON、比較画面、出典表示を使い、Nuxtでの静的配信と段階的な描画を試せます。現行版は引き続き全行を一度に表示します。

## 起動

リポジトリのルートでNode.js 26を使って実行します。

```sh
npm ci
npm run dev:nuxt
```

劇場JSONや共有するHTML・CSS・JavaScriptを変更したら開発サーバーを再起動してください。Vueコンポーネントは開発中に自動更新されます。

## 現行版との共通部分

- ヘッダーとテーマ選択はVueで描画します。比較画面は現行版のテンプレート、スタイル、操作処理を共有しています。
- `prepare.mjs` がビルド時に比較画面と画像を `prototype/generated/` と `prototype/public/comparison/` に出力します。これらは直接編集・コミットしません。
- 最初の24件を表に配置し、残りはHTMLの `template` に保持します。検索・絞り込み・相性の計算は全件を対象にします。追加表示時に劇場データを再取得する必要はありません。

## 静的配信の確認

```sh
npm run check:nuxt
npm run preview:nuxt
```

VueのLint、型検査、静的生成を行い、`prototype/.output/public` を [ローカルで配信](http://127.0.0.1:3827/)します。CSSの検査はルートの `npm run lint:css` に含まれます。

- スマホ幅ではカード、PC幅ではリストが初期表示になります。最初の24件から、末尾に近づくと自動で24件ずつ追加表示します。途中で表示形式を切り替えても、表示済みの件数が維持されることを確認します。
- ScreenXとULTRA 4DXを同時に選択し、リストとカードで件数が一致することを確認します。絞り込みは未表示のスクリーンにも適用されます。
- 方式別のタブで側面スクリーンの方式・形状・角度、4D演出、IMAXの映像方式を確認します。
- 「作品との相性」でビスタを選び、比率が近い順に並べ替えます。スクロール後の行でも黒帯・カットの割合と出典を確認します。
- 劇場名や都道府県の検索、該当なし、リセット、ヘルプ、テーマ切り替えを確認します。

## モバイルの計測

Chromeを利用できる環境で、リポジトリのルートから実行します。

```sh
npm run build
npm run lighthouse:mobile
npm run build:nuxt
npm exec -- lhci autorun --failOnUploadFailure --collect.staticDistDir=prototype/.output/public --upload.outputDir=build/nuxt-mobile
```

レポートは `build/lighthouse-mobile/` と `build/nuxt-mobile/` に保存されます。初期表示の件数、画像の配信方法、Nuxtの読み込み処理が異なるため、計測値にはそれぞれの影響が含まれます。
