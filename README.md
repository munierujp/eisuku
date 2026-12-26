[![build](https://github.com/munierujp/sukuera/actions/workflows/build.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/build.yml)
[![test](https://github.com/munierujp/sukuera/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/test.yml)
[![test-e2e](https://github.com/munierujp/sukuera/actions/workflows/test-e2e.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/test-e2e.yml)
[![typecheck](https://github.com/munierujp/sukuera/actions/workflows/typecheck.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/typecheck.yml)
[![eslint](https://github.com/munierujp/sukuera/actions/workflows/eslint.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/eslint.yml)
[![secretlint](https://github.com/munierujp/sukuera/actions/workflows/secretlint.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/secretlint.yml)
[![stylelint](https://github.com/munierujp/sukuera/actions/workflows/stylelint.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/stylelint.yml)
[![markuplint](https://github.com/munierujp/sukuera/actions/workflows/markuplint.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/markuplint.yml)
[![lockfile-lint](https://github.com/munierujp/sukuera/actions/workflows/lockfile-lint.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/lockfile-lint.yml)
[![actionlint](https://github.com/munierujp/sukuera/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/actionlint.yml)
[![lighthouse](https://github.com/munierujp/sukuera/actions/workflows/lighthouse.yml/badge.svg)](https://github.com/munierujp/sukuera/actions/workflows/lighthouse.yml)

# スクエラ

IMAX・Dolby Cinema・ScreenX・4DX・ULTRA 4DX・MX4DなどのPLF（プレミアム・ラージ・フォーマット）を中心に、全国の映画館のスクリーンを比較できるウェブサービスです。スクリーンのサイズやアスペクト比、座席数、音響、特殊演出などを比較できます。

Dolby Vision+Atmosのスクリーンも掲載しています。劇場や上映方式で絞り込めるほか、作品の縦横比を指定すると、正面スクリーンに映したときの黒帯とカットの割合を試算できます。

[スクリーン一覧](https://sukuera.munieru.app/) · [アスペクト比を図で比較](https://sukuera.munieru.app/aspect-ratio/)

比較図の[風景画像](assets/landscape.jpg)は、スクエラ用に ChatGPT で生成したものです。正面と左右のスクリーンには、同じ画像の異なる範囲を表示しています。[生成元と利用条件の確認記録](https://github.com/munierujp/sukuera/issues/88)

### ScreenXで絞り込んだ例

<img src="docs/screenshots/list.png" width="660" alt="PCのリスト表示で複数の劇場の正面スクリーン比率や側面スクリーン方式を比較する画面">
<img src="docs/screenshots/cards.png" width="200" alt="スマホのカード表示で劇場ごとに座席数や正面スクリーン比率を確認する画面">

[劇場データを訂正する](data/README.md) · [都道府県別の劇場ファイル](data/theaters)

## 手元で見る

Nuxt 4、Vue 3、TypeScript、Nuxt UI、Tailwind CSS を使っています。Node.js 26 と npm 11.10.0 以上 13 未満を用意します。nvm を使う場合は、リポジトリのルートで `nvm install` と `nvm use` を実行してください。

```sh
npm ci
npm run dev
```

ターミナルに表示された URL を開きます。一覧は `/`、アスペクト比比較は `/aspect-ratio` です。タブで行き来すると、一覧の検索条件を維持できます。単体 HTML では同じページで比較できます。

開発サーバーの起動時に [scripts/prepare.mjs](scripts/prepare.mjs) が劇場データ、比較画面の HTML、CSS、JavaScript と画像を準備します。`src/`、`data/` や `assets/`を変更したときは開発サーバーを再起動してください。`generated/` と `public/comparison/` は自動生成されます。

## ビルドと配布

```sh
npm run build
npm run preview
```

[プレビュー](http://127.0.0.1:3827/) で静的配信時の表示を確認できます。ローカルでのビルドでは公開されません。

| 生成物 | 用途 |
| --- | --- |
| `.output/public/` | Nuxt が静的生成した公開用ファイル一式 |
| `build/screenx.html` | ブラウザーで直接開ける単体 HTML |
| `build/screens.csv` | 一覧を表計算ソフトで開くための CSV |
| `build/dates.csv` | 項目ごとの掲載内容・確認日・調査日の CSV |

公開用ファイルだけなら `npm run generate`、単体 HTML と CSV だけなら `npm run export` を使います。後者は Node.js の標準モジュールだけで動き、`node build.mjs` でも実行できます。

### GitHub Pages への公開

[公開サイト](https://sukuera.munieru.app/) は独自ドメインのルートで配信します。[公開ワークフロー](.github/workflows/pages.yml) は `munierujp/sukuera` の `main` へのプッシュ、または `main` を選んだ手動実行で動きます。PR の作成・更新では公開しません。

1. `npm ci` と `npm run generate` を実行します。
2. `node --test checks/site.mjs` で生成したサイトをスマホ幅と PC 幅で検査します。
3. 検査が通ったら `.output/public/` だけを GitHub Pages に配信します。ソースや CSV、単体 HTML を含む `build/` は配信対象外です。

Settings → Pages では GitHub Actions を選び、独自ドメイン `sukuera.munieru.app` と Enforce HTTPS を維持します。公開ジョブはリポジトリIDとブランチで制限しています。再公開する場合は Actions → GitHub Pages に公開 → Run workflow で `main` を選択します。

[リポジトリ名と独自ドメインの移行手順](docs/migration.md)に、旧URLの廃止と切り戻し方法をまとめています。

### GitHub でのリリース

1. リリース前に `npm version <バージョン> --no-git-tag-version` を実行します。たとえば `npm version 0.6.0 --no-git-tag-version` で、コミットやタグを作らずに `package.json` と `package-lock.json` を更新できます。
2. 両ファイルの変更を同じ PR に含めてマージし、リリース対象の `main` のコミットで CI と公開が成功したことを確認します。
3. そのコミットのバージョンに `v` を付けた文字列（例 `v0.6.0`）をタグ名とリリースタイトルに使います。同じコミットから生成した `build/screenx.html` だけを添付します。

## テスト

`npm test` で劇場データ、出典リンク、CSV、単体 HTML の検査を実行します。

`npm run test:e2e` はビルド後、Nuxt の静的サイトと単体 HTML を Chrome で開き、スマホ幅と PC 幅で検索、カード表示、出典、ヘルプ、テーマとアスペクト比比較を検査します。Chrome または Chromium の実行ファイルは環境変数 `CHROME_BIN` で指定できます。


## 開発用の検査

Node.js 26、npm 11.10.0 以上 13 未満と Chrome または Chromium を使います。リポジトリのルートで開発用パッケージをインストールし、CI と同じ検査を実行します。

```sh
npm ci
npm run check
```

`check` はロックファイル、秘密情報、JavaScript、CSS、ビルド後の HTML、Vue と TypeScript の型、単体テスト、ブラウザーテストを順番に確認します。

PR と `main` へのプッシュで、[各ワークフロー](.github/workflows) が個別に実行されます。`main` へのマージには、7つの検査と[ビルド](.github/workflows/build.yml)、[単体テスト](.github/workflows/test.yml)、[E2E テスト](.github/workflows/test-e2e.yml)の計10件が必須です。Lighthouse は計測用です。

ページ先頭のバッジで各ワークフローの結果を確認できます。個別の手動実行も可能です。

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

`lint:html` は静的生成した `.output/public/index.html` を検査します。[検査範囲と例外](CONTRIBUTING.md#検査範囲と例外) も参照してください。

### Lighthouse で計測する

```sh
npm run lighthouse
```

[Lighthouse CI の設定](.lighthouserc.json) で `.output/public/` を一時配信し、モバイルと PC を順に計測します。結果は `build/lighthouse-mobile/report.html` と `build/lighthouse-desktop/report.html` をブラウザーで開いて確認できます。

[GitHub Actions の lighthouse](.github/workflows/lighthouse.yml) では端末別に計測します。レポートは実行結果の Artifacts から取得できます。スコアは環境により変動するためマージ条件には含めていません。

Nuxt 移行前の参考値は macOS、Node.js 26.6.0、ヘッドレス Chrome 159、Lighthouse CI 0.16.1（Lighthouse 13.6.0）のローカル計測です。

| 条件 | パフォーマンス | アクセシビリティ | ベストプラクティス | SEO |
| --- | ---: | ---: | ---: | ---: |
| モバイル | 61 | 100 | 100 | 100 |
| デスクトップ | 98 | 100 | 100 | 100 |

## 掲載内容を更新する

[都道府県別の劇場ファイル](data/theaters) は1劇場につき1つのJSONです。対象スクリーンの値、出典、確認日を同じ箇所で更新できます。例は [USシネマつくば](data/theaters/08-ibaraki/us-cinemas-tsukuba.json) を参照してください。

[編集方法とPRの手順](data/README.md) に沿って変更し、ビルドとテストを実行します。

新しいグループは [data/groups.json](data/groups.json) にグループ名とIDを登録します。

## 画面と公開設定

- [app/](app) にページと Vue コンポーネント、[nuxt.config.ts](nuxt.config.ts) に静的生成と画面の共通設定があります。
- 比較機能は単体 HTML と [テンプレート](src/template.html)、[スタイル](src/style.css)、[操作処理](src/app.js) を共有します。最初に24件を表示し、末尾に近づくと24件ずつ追加します。検索と絞り込みは初めから全件が対象です。
- [public/](public) にファビコンと共有用画像があります。正規 URL と共有画像の URL は [src/metadata.mjs](src/metadata.mjs) の `PUBLIC_BASE` を参照します。
- `npm run generate` は同じ公開 URL から `robots.txt` と `sitemap.xml` を生成します。サイトマップには一覧とアスペクト比比較の正規 URL を掲載します。ドメイン切り替え後に両ファイルを本番で確認し、Google Search Console で新しいサイトマップを送信します。

## 情報提供・訂正・不具合報告

一覧上部またはヘルプから報告の種類を選びます。情報アイコンや吹き出しから開くと、劇場名・スクリーン・上映方式・対象項目が入力されます。[GitHubから直接報告](https://github.com/munierujp/sukuera/issues/new/choose)することもできます。

「下書きを確認」までは端末内で処理します。「GitHubで確認」を押すと、タイトルと本文がURLに含まれます。長い本文はコピーして貼り付けてください。投稿にはGitHubへのログインが必要です。投稿内容は公開されるため、個人情報や予約番号を含めないでください。スクエラはメールアドレスを収集しません。

掲載データの訂正とコードの改善はプルリクエストでも受け付けています。[参加方法](CONTRIBUTING.md) をご覧ください。

## ライセンス

[MIT License](LICENSE)

第三者の著作物、商標等に関する権利は、それぞれの権利者に帰属します。公開サイトでは `comparison/LICENSE.txt` に表記を収録し、HTML コメントに参照先を記載しています。単体 HTML では HTML コメントに該当するライセンスの本文を収録しています。

公開用ビルドでは Vite がクライアントに含まれるパッケージのバージョンと許諾文を収集します。アイコンは別途 [scripts/licenses.mjs](scripts/licenses.mjs) で補っています。Lucide の更新時は [収録した原文](https://github.com/lucide-icons/lucide/blob/d12716834ef2abe45c351e72f023ab69b6738fe2/LICENSE) と更新先を比較し、変更があれば [licenses/Lucide.txt](licenses/Lucide.txt) と参照先を更新してください。素材を追加したときは単体 HTML にも含まれるか確認し、該当する表記を追加して `npm run test:e2e` を実行します。
