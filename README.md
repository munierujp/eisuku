# えいすく 〜映画館のスクリーン比べてみた〜

全国の映画館をスクリーン単位で比較できる静的サイトです。ScreenX、4DX、ULTRA 4DX、MX4D、Dolby Cinema、Dolby Vision+Atmos、IMAXを掲載しています。

劇場や上映方式で絞り込み、座席数、スクリーンの比率・サイズ、音響、側面スクリーン、4Dの演出を比較できます。作品の縦横比を指定すると、正面スクリーンに映したときの黒帯とカットの割合を試算できます。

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

## 掲載内容を更新する

1. [data/screens.csv](data/screens.csv) で該当スクリーンの行を編集します。列順は画面の項目と対応しています。座席数は整数、寸法は「幅×高さ」の順でメートル単位です。
2. [data/sources.json](data/sources.json) の「劇場名|スクリーン」ごとに、出典とリンクを更新します。`refs` は資料名とURLの組、`facility` は公式の施設案内、`eiga` は映画.comの劇場ページです。側面の形状や角度を変えた場合は `geometry` の値と根拠も更新します。
3. [data/dates.csv](data/dates.csv) に項目ごとの掲載内容と日付を記録します。公式サイトURL、スクリーン、上映方式、項目の組で照合します。最終確認日、最終調査日、掲載記録日のいずれか1つだけを記入します。ビルドで日付が更新されることはありません。
4. `node build.mjs` を再実行します。重複や出典の不足、掲載内容と日付記録の不一致があれば修正します。リストとカードで対象のスクリーンを検索し、情報アイコンから出典と日付を確認します。

新しいグループのアイコンは `assets/groups/` に置き、[data/groups.json](data/groups.json) に登録します。

## 画面と公開設定

- [src/template.html](src/template.html) に画面構成、スタイル、絞り込みや比率比較の処理があります。
- [src/render.mjs](src/render.mjs) でリンク、アイコン、SNS共有用のメタデータを生成します。公開前に `PUBLIC_BASE` が配信先のURLと一致するか確認してください。
- `assets/site/` にファビコンと共有用画像があります。

## 情報提供・訂正

一覧の情報アイコンまたは吹き出しから情報提供できます。[GitHub Issues](https://github.com/munierujp/eisuku/issues) を利用する場合は、劇場名、スクリーン、該当項目、確認時期、参考URLをお知らせください。Issueは公開されます。予約番号などの個人情報は含めないでください。
