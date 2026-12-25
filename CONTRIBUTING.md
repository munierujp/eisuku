# えいすくへの参加方法

劇場情報の修正とコードの改善をプルリクエスト（PR）で受け付けています。変更を提案するだけの場合は [Issues](https://github.com/munierujp/eisuku/issues) も使えます。公開の場に予約番号や個人情報を記載しないでください。

## 劇場情報を訂正する

[劇場データの編集方法](data/README.md) に従い、対象の劇場の JSON で値、出典、確認方法と日付をまとめて変更します。確認できた日には `checkedAt`、調査のみの場合は `researchedAt` を使います。公式サイトなどの根拠を示し、元の資料の文章や画像の転載は避けてください。

GitHub 上で対象ファイルを開いて鉛筆アイコンから直接編集できます。新しいブランチに変更を保存し、PR を作成してください。手元で確認できなかった場合はその旨を明記し、CI の結果を確認してください。

## 手元でコードを変更する

1. リポジトリをフォークし、手元にクローンします。最新の `main` から作業用ブランチを作ります。
2. Node.js 26、npm 11.10.0 以上 13 未満、Google Chrome または Chromium を用意します。nvm を使う場合は次のコマンドを実行します。

```sh
nvm install
nvm use
npm ci
```

3. 変更後に検査します。Chrome の実行ファイルを指定するには環境変数 `CHROME_BIN` を使います。

```sh
npm run check
```

4. 画面を変更した場合は `build/screenx.html` を開き、スマホ幅と PC 幅でライト・ダーク両テーマを確認します。性能に関わる変更では [Lighthouse の計測方法](README.md#lighthouse-で計測する) も参照してください。

## PR を提出する

作業ブランチをフォーク先にプッシュし、[munierujp/eisuku の main 向けに PR を作成](https://github.com/munierujp/eisuku/compare)します。タイトルと本文は日本語で、変更理由と確認した内容を書いてください。

- データの変更には劇場名、スクリーン、対象項目、確認日または調査日と出典 URL を添えます。
- コードの変更には変更前後の動作、実行したテスト、関連する Issue があれば番号を添えます。表示変更には画面の例があると確認しやすくなります。
- `build/` や `node_modules/` は含めません。依存関係を変更した場合は `package-lock.json` も更新します。

コードと掲載データでは[ライセンスの適用範囲](README.md#ライセンス)が異なります。投稿する権利のある内容をお送りください。

## 検査範囲と例外

- Secretlint はソース、設定、ドキュメント、劇場データを調べます。生成物、依存パッケージ、画像は除きます。
- ESLint は Node.js の処理とブラウザー用の処理を分けて検査します。`src/app.js` の既存の複雑な関数、画面状態の書き換え、スクロール・リサイズ時の位置調整は [eslint-suppressions.json](eslint-suppressions.json) にルール別の件数を記録しています。増やさずに修正し、減った場合は次のコマンドで記録を更新してください。

```sh
npm exec -- eslint --prune-suppressions
```

- ESLint の JSDoc 必須ルールはエクスポートする関数を対象にしています。ブラウザー上で実行するコードは `src/*.js` と `checks/page.js` に分け、DOM のグローバル変数をこれらにだけ許可します。
- TypeScript の型検査は `eslint.config.ts` が対象です。ブラウザー用の CSS と JavaScript は埋め込み前のソースを検査します。
- Stylelint は標準設定を基に、HTML と JavaScript からも参照するクラス名と ID の命名規則に合わせています。テーマと画面幅ごとの上書きがあるため、セレクターの詳細度の降順については `src/style.css` だけ検査を除外します。
- Markuplint は生成後の HTML を検査します。スクリーン番号と「×」だけではリンク先や操作を説明できないため、読み上げ用の `aria-label` を優先しています。ロゴの背景を透過させる SVG の色変換行列は、Markuplint が 0〜1 の範囲外の係数をエラーにするため、該当する6個の行列に限って値の検査を除外しています。
- `eslint-plugin-tsdoc` の間接依存を `overrides` で他の ESLint プラグインと同じ系列にそろえています。更新時はこの指定を外せるか、`npm ci`、`npm audit`、`npm run check` で確認してください。
