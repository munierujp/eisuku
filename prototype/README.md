# えいすくのNuxt検証版

[移行方針を検討するための試作](https://github.com/munierujp/eisuku/issues/52)です。現行版と同じ劇場JSONと検証処理を使い、検索・複数選択・表示切り替えを試せます。現行版のビルドと配信先は変更していません。

## 起動

リポジトリのルートでNode.js 26を使って実行します。

```sh
npm ci
npm run dev:nuxt
```

劇場JSONを編集した場合は開発サーバーを再起動してください。`prepare.mjs` が毎回データを検証して一覧用の項目を抽出します。生成した `app/screens.generated.json` はコミットしません。

## 静的配信の確認

```sh
npm run check:nuxt
npm run preview:nuxt
```

VueのLint、型検査、静的生成を行い、`prototype/.output/public` を [ローカルで配信](http://127.0.0.1:3827/)します。CSSの検査はルートの `npm run lint:css` に含まれます。

- スマホ幅ではカード、PC幅ではリストが初期表示になります。最初の24件から、末尾に近づくと自動で24件ずつ追加表示します。途中で表示形式を切り替えても、表示済みの件数が維持されることを確認します。
- ScreenXとULTRA 4DXを同時に選択し、リストとカードで件数が一致することを確認します。絞り込みは未表示のスクリーンにも適用されます。
- 劇場名や都道府県の検索、該当なし、リセット、テーマ切り替えを確認します。

## モバイルの計測

Chromeを利用できる環境で、リポジトリのルートから実行します。

```sh
npm run build
npm run lighthouse:mobile
npm run build:nuxt
npm exec -- lhci autorun --failOnUploadFailure --collect.staticDistDir=prototype/.output/public --upload.outputDir=build/nuxt-mobile
```

レポートは `build/lighthouse-mobile/` と `build/nuxt-mobile/` に保存されます。検証版は表示項目を絞っています。出典ダイアログや比率比較ツール、上映方式別の詳細は未移植のため、数値には機能差や初期表示件数の差も含まれます。
