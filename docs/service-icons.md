# ロゴ・アイコン台帳

## 劇場グループ

[assets/groups](../assets/groups) の画像をリスト、カード、フィルターで使用します。ファイル名のリンク先が取得元です。取得日は全件不明です。2026-12-25に保存した記録があります。

| グループ | ファイル・取得元 | 表示時の加工 | 利用条件 |
| --- | --- | --- | --- |
| TOHOシネマズ | [`toho.icon`](https://www.tohotheater.jp/responsive/images/icon/TClogo_main.png) | 白地を透過 | [複製・公衆送信に制限](https://www.tohotheater.jp/info/help.html) |
| ユナイテッド・シネマ | [`uc.icon`](https://www.unitedcinemas.jp/icon.ico) | 寸法のみ | 未確認 |
| イオンシネマ | [`aeon.icon`](https://www.aeoncinema.com/assets_2025/img/favicon.ico) | 白地を透過 | [商標の使用・複製に制限](https://www.aeoncinema.com/sitepolicy/) |
| 109シネマズ | [`nine.icon`](https://109cinemas.net/icon.svg) | 寸法のみ | 未確認 |
| MOVIE ON | [`movie.icon`](https://movieon.jp/test/wp-content/themes/wp-theme-movieon-renewal/assets/images/event/favicon.png) | 単色化・透過 | 未確認 |
| USシネマ | [`us.icon`](https://uscinemas.jp/wp-content/themes/cinemax_bootstrap/favicon.ico) | 寸法のみ | 未確認 |
| シネマサンシャイン | [`cs.icon`](https://portal.cinemasunshine.smart-spoke.com/uploads/appli_logo_53acec3e8f.png) | 単色化・透過、ダークモードでは白 | 未確認 |
| フォーラム | [`forum.icon`](https://www.forum-movie.net/favicon.ico) | 単色化・透過、ダークモードでは白 | [私的利用外の使用に制限](https://www.forum-movie.net/disclaimer) |
| 松竹マルチプレックスシアターズ | [`smt.icon`](https://www.smt-cinema.com/assets/img/favicon.ico) | 寸法のみ | [複製・改変に制限](https://www.smt-cinema.com/aboutsite/index.html) |
| T・ジョイ | [`tjoy.icon`](https://tjoy.jp/img/common/fav/130_favicon.ico?1574124898) | 寸法のみ | 未確認 |
| HUMAXシネマズ | [`humax.icon`](https://humax-cinema.co.jp/wp-content/uploads/2026/03/favicon_HUMAXCINEMA.jpg) | 単色化・透過、ダークモードでは白 | [改変・転載に制限](https://humax-cinema.co.jp/sitepolicy/) |
| コロナシネマワールド | [`korona.icon`](https://cinema.korona.co.jp/uploads/favicon_e9ae7a91c5.png) | 寸法のみ | [複製・送信・改変に制限](https://cinema.korona.co.jp/terms/) |
| 中日本興業 | [`nk.icon`](https://www.nakanihonkogyo.co.jp/topics_file?img=/img/icon/apple-touch-icon.png) | 単色化・透過、ダークモードでは白 | 未確認 |
| アースシネマズ | [`earth.icon`](https://earthcinemas.co.jp/wp-content/uploads/2019/10/cropped-favicom-32x32.png) | 寸法のみ | 未確認 |
| フューレック | [`furec.icon`](https://www.furec.jp/favicon.ico) | 白地を透過 | 未確認 |

白地を透過する画像はダークモードで明るさとコントラストも調整します。

## サービス・操作用アイコン

| 使用箇所 | ファイル | 取得元 | 取得日 | 加工 | 利用条件 |
| --- | --- | --- | --- | --- | --- |
| 上映予定・ヘルプ | [eiga.ico](../assets/eiga.ico) | [映画.comの指定先](https://media.eiga.com/favicon.ico)（推定） | 不明 | 縮小 | [複製・掲載等に制限](https://eiga.com/info/kiyaku/) |
| 座席口コミ・ヘルプ | [cinefav.png](../assets/cinefav.png) | [シネファボ](https://cinefav.com/favicon.ico) | 不明 | ICO内のPNGを抽出、角丸表示 | 未確認 |
| フッター | [template.html](../src/template.html) 内のX・GitHubロゴ | 不明 | 不明 | 文字色を継承 | [X](https://about.x.com/en/who-we-are/brand-toolkit)・[GitHub](https://brand.github.com/foundations/logo) のブランド規定 |
| 地図・座席表・操作ボタン | [map.svg](../src/map.svg)、[seat.svg](../src/seat.svg)、[template.html](../src/template.html) | 不明 | 不明 | 単色表示 | 未確認 |
| ヘルプ・ページ切り替え・テーマ | [app.vue](../app/app.vue)、[ThemeMenu.vue](../app/components/ThemeMenu.vue) | [Lucide](https://www.npmjs.com/package/@iconify-json/lucide) | 不明 | SVG表示 | [ISC・Feather由来分はMIT](https://lucide.dev/license) |
| ファビコン・ホーム画面 | [public](../public) の `favicon.svg`、`favicon.ico`、`icon-32.png`、`apple-touch-icon.png` | 自作 | 対象外 | 形式・サイズ別に出力 | [MIT](../LICENSE) |

## 追加・差し替え

1. 取得元、取得日、加工内容、サイトへの掲載とHTML・ZIP等での再配布条件を確認し、台帳を更新します。既存素材の確認状況は [#85](https://github.com/munierujp/sukuera/issues/85) を参照してください。
2. グループ画像は [data/groups.json](../data/groups.json) の値に `.icon` を付けて `assets/groups/` に置き、[色補正](../src/app.js) と両テーマでの表示を確認します。
3. `npm run check` を実行し、単体HTMLとZIPに含まれる画像・権利表記を確認します。
