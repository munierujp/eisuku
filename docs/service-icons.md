# ロゴ・アイコン台帳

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
2. `npm run check` を実行し、単体HTMLとZIPに含まれる画像・権利表記を確認します。
