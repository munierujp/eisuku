[![build](https://github.com/munierujp/eisuku/actions/workflows/build.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/build.yml)
[![test](https://github.com/munierujp/eisuku/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/test.yml)
[![test-e2e](https://github.com/munierujp/eisuku/actions/workflows/test-e2e.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/test-e2e.yml)
[![typecheck](https://github.com/munierujp/eisuku/actions/workflows/typecheck.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/typecheck.yml)
[![eslint](https://github.com/munierujp/eisuku/actions/workflows/eslint.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/eslint.yml)
[![secretlint](https://github.com/munierujp/eisuku/actions/workflows/secretlint.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/secretlint.yml)
[![stylelint](https://github.com/munierujp/eisuku/actions/workflows/stylelint.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/stylelint.yml)
[![markuplint](https://github.com/munierujp/eisuku/actions/workflows/markuplint.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/markuplint.yml)
[![lockfile-lint](https://github.com/munierujp/eisuku/actions/workflows/lockfile-lint.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/lockfile-lint.yml)
[![actionlint](https://github.com/munierujp/eisuku/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/actionlint.yml)
[![lighthouse](https://github.com/munierujp/eisuku/actions/workflows/lighthouse.yml/badge.svg)](https://github.com/munierujp/eisuku/actions/workflows/lighthouse.yml)

# えいすく 〜映画館のスクリーン比べてみた〜

全国の映画館をスクリーン単位で比較できる静的サイトです。ScreenX、4DX、ULTRA 4DX、MX4D、Dolby Cinema、Dolby Vision+Atmos、IMAXを掲載しています。

劇場や上映方式で絞り込み、座席数、スクリーンの比率・サイズ、音響、側面スクリーン、4Dの演出を比較できます。作品の縦横比を指定すると、正面スクリーンに映したときの黒帯とカットの割合を試算できます。

[劇場データを訂正する](data/README.md) · [都道府県別の劇場ファイル](data/theaters)

## 手元で見る

[Node.js 26](https://nodejs.org/) の標準モジュールだけで生成できます。外部パッケージのインストールは不要です。nvm を使う場合は、リポジトリのルートで次のコマンドを実行すると [`.nvmrc`](.nvmrc) のバージョンに切り替えられます。

```sh
nvm install
nvm use
```

リポジトリのルートでビルドします。

```sh
node build.mjs
```

ブラウザで `build/screenx.html` を開くと、サーバーを起動せずに確認できます。

| 生成物 | 用途 |
| --- | --- |
| `build/screenx.html` | アイコンを埋め込んだ単体の確認用ページ |
| `build/site/` | 公開用の静的ファイル一式。入口は `index.html` |
| `build/eisuku-site.zip` | 公開用ファイルをまとめたZIP |
| `build/screens.csv` | 一覧を表計算ソフトで開くためのCSV |
| `build/dates.csv` | 項目ごとの掲載内容・確認日・調査日のCSV |

生成物はGitの管理対象から外しています。ビルド時に外部への通信やデプロイは行いません。

## テスト

CSV、日付、リンクの検証と公開用ファイルの生成を一時ディレクトリでテストできます。

```sh
node --test
```

Chrome または Chromium がある環境では、スマホ幅と PC 幅で検索、出典表示、カードへの切り替え、ヘルプも確認できます。ブラウザーの実行ファイルは環境変数 `CHROME_BIN` で指定できます。省略時は macOS の標準配置の Google Chrome、その他の環境では `google-chrome` を使います。

```sh
node --test checks/browser.mjs
```

## 開発用の検査

Node.js 26、npm 11.10.0 以上 13 未満と Chrome または Chromium を使います。リポジトリのルートで開発用パッケージをインストールし、CI と同じ検査を実行します。

```sh
npm ci
npm run check
```

`check` はロックファイル、秘密情報、JavaScript、CSS、ビルド後の HTML、設定ファイルの型、単体テスト、ブラウザーテストを順番に確認します。

PR では [check](.github/workflows/check.yml) が、7つの検査と[ビルド](.github/workflows/build.yml)、[単体テスト](.github/workflows/test.yml)、[E2E テスト](.github/workflows/test-e2e.yml)を並列に実行します。全10ジョブが成功すると、必須チェック `check` が成功します。

`main` への反映後は各ワークフローが直接実行され、ページ先頭のバッジに結果が表示されます。各ワークフローは個別に手動実行できます。

必要な検査だけを実行する場合は、`npm ci` の後に次のコマンドから選べます。

```sh
npm run lint:lockfile
npm run lint:secrets
npm run lint:eslint
npm run lint:css
npm run lint:html
npm run typecheck
npm test
npm run test:e2e
```

`lint:html` はビルドしてから、表の全行とダイアログを含む `build/site/index.html` を検査します。[検査範囲と例外](CONTRIBUTING.md#検査範囲と例外) も参照してください。

### Lighthouse で計測する

```sh
npm run lighthouse
```

[Lighthouse CI の設定](.lighthouserc.json) で `build/site/` を一時配信し、モバイルと PC を順に計測します。結果は `build/lighthouse-mobile/report.html` と `build/lighthouse-desktop/report.html` をブラウザーで開いて確認できます。

[GitHub Actions の lighthouse](.github/workflows/lighthouse.yml) では端末別に計測します。レポートは実行結果の Artifacts から取得できます。スコアは環境により変動するためマージ条件には含めていません。

初回の参考値は macOS、Node.js 26.6.0、ヘッドレス Chrome 159、Lighthouse CI 0.16.1（Lighthouse 13.6.0）のローカル計測です。

| 条件 | パフォーマンス | アクセシビリティ | ベストプラクティス | SEO |
| --- | ---: | ---: | ---: | ---: |
| モバイル | 61 | 100 | 100 | 100 |
| デスクトップ | 98 | 100 | 100 | 100 |

## 掲載内容を更新する

[都道府県別の劇場ファイル](data/theaters) は1劇場につき1つのJSONです。対象スクリーンの値、出典、確認日を同じ箇所で更新できます。例は [USシネマつくば](data/theaters/08-ibaraki/us-cinemas-tsukuba.json) を参照してください。

[編集方法とPRの手順](data/README.md) に沿って変更し、ビルドとテストを実行します。

新しいグループのアイコンは `assets/groups/` に置き、[data/groups.json](data/groups.json) に登録します。

## 画面と公開設定

- [src/template.html](src/template.html) に画面構成、[src/style.css](src/style.css) にスタイル、[src/app.js](src/app.js) に絞り込みや比率比較、[src/theme.js](src/theme.js) にテーマ切り替えの処理があります。ビルド時に CSS と JavaScript を HTML に埋め込みます。
- [src/render.mjs](src/render.mjs) でリンク、アイコン、SNS共有用のメタデータを生成します。公開前に `PUBLIC_BASE` が配信先のURLと一致するか確認してください。
- `assets/site/` にファビコンと共有用画像があります。

## 情報提供・訂正

一覧の情報アイコンまたは吹き出しから情報提供できます。[GitHub Issues](https://github.com/munierujp/eisuku/issues) を利用する場合は、劇場名、スクリーン、該当項目、確認時期、参考URLをお知らせください。Issueは公開されます。予約番号などの個人情報は含めないでください。

掲載データの訂正とコードの改善はプルリクエストでも受け付けています。[参加方法](CONTRIBUTING.md) をご覧ください。

## ライセンス

[MIT License](LICENSE) は、えいすくの自作コードに限って適用します。`package.json` の `SEE LICENSE IN LICENSE` は [npm のライセンスファイル指定](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#license) です。対象は `build.mjs`、`src/` の JavaScript・CSS と `template.html` の HTML マークアップ、`test/`・`checks/` のコード、`eslint.config.ts` です。

- 劇場データ、出典の一覧、解説文、自作画像は MIT の対象外です。このライセンスでの再配布や利用の許諾は行いません。
- 第三者のロゴ、アイコン、商標、画像、引用などは各権利者の条件に従ってください。
- 生成された HTML や ZIP でも適用範囲は同じです。HTML の冒頭に対象範囲とライセンス本文を収録しています。
