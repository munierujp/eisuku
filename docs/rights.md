# 掲載情報と配布物の権利・利用条件

2026-12-26 確認。[調査 #85](https://github.com/munierujp/sukuera/issues/85) の記録。優先するのは、配布済みのコードと画像の扱いを明確にすること。

| 判定 | 対象と次の対応 |
| --- | --- |
| 要対応 | [#86](https://github.com/munierujp/sukuera/issues/86) 公開サイトとZIPに含まれるライブラリ・アイコンの権利表記を補う。 |
| 要対応・判断保留 | [#87](https://github.com/munierujp/sukuera/issues/87) [ロゴ・アイコン台帳](service-icons.md) の条件に従い、掲載・加工・再配布の根拠が整わないものを文字や自作図形に置き換える。README画像も対象。 |
| 判断保留 | [#88](https://github.com/munierujp/sukuera/issues/88) 比較用の風景画像は原作者と利用条件を確認する。確認できなければ差し替える。 |
| 要対応・判断保留 | [#89](https://github.com/munierujp/sukuera/issues/89) 過去の一括取得、現行の出典、リンク先の条件を照合する。 |
| 問題なし | 確認した範囲での名称による識別、個別の事実を自分の言葉で記す方法、自作ファビコン、Google マップの検索リンク。 |

「要対応」は具体的な条件との照合や補足が必要なもの、「判断保留」は根拠や適用範囲を確認できないもの。違反の認定や個別の法的意見を示すものではない。許諾記録が見つからない場合、許諾の有無は不明とした。

## 調査範囲

[ソース 29e31c7](https://github.com/munierujp/sukuera/tree/29e31c781ff922036f479dbba96334cd4520f888)、[Pagesの公開成果物 1a2b77e](https://github.com/munierujp/sukuera/actions/runs/51933456590)、[v0.5.0](https://github.com/munierujp/sukuera/releases/tag/v0.5.0) の `screenx.html` と `sukuera-site.zip` を別々に確認した。制作時の保存記録は照合に使い、取得した記事・画像・投稿データなどの調査資料はここに添付していない。

[劇場JSON](../data/theaters) 137館・176スクリーンのURLは重複を除き77ホスト・880件。うちパスがPDFのものは25件。クエリやページ指定を含むURL文字列で集計した。ヘルプ・作品例や動的に作る地図リンクは別枠。[参照先の一覧と再集計方法](source-hosts.md) を参照。規約本文の確認は利用量や取得方法に応じて優先したサイトに限る。全記事との逐語照合、全ホストの最新規約、過去の全通信や許諾の有無までは確認できていない。

## 法令上の論点

- [著作権法](https://laws.e-gov.go.jp/law/345AC0000000048) 第2条第1項第1号、第12条・第12条の2。座席数などの個々の事実と、解説文・写真・図・表の創作的な選択や配列、データベースの体系的構成は分けて検討する。数字だけであっても他者の表をまとめて取り込む場合は経緯と利用条件を確認する。
- 同法第20条・第21条・第23条・第27条。画像を保存して配布・送信する場合は、その根拠と変更可能な範囲を確認する。第32条・第48条に基づく引用には、公正な慣行、目的に照らして正当な範囲、出所の明示等が必要。装飾やリンク用のロゴについて出典を示しただけで引用と扱わない。
- 同法第30条の4と[文化庁の整理](https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html)。「情報解析」としての利用、内容を読み取るための利用、成果の公開を区別する。生成AIを経由したことだけで転載や再配布が許されるとは判断しない。
- [商標法](https://laws.e-gov.go.jp/law/334AC0000000127) 第26条第1項第6号。掲載する劇場・上映方式の識別に必要な名称と、スクエラ自身の出所を示す使い方を区別する。公式・提携サービスと誤認させる表示を避ける。個々のロゴや商標登録の範囲は別に確認する。

## 掲載データと出典

| 使用箇所・方法 | 条件と判断 |
| --- | --- |
| [劇場JSON](../data/theaters) の座席数・寸法・方式など | 個別に照合した事実を共通の項目に整理する方法は問題なし。劇場公式、ニュース、発表資料、個人の鑑賞記で異なる記述は [編集手順](../data/README.md) に従って根拠と日付を残す。確認時点で `method` が「掲載記録のみ」の項目は423件あり、全件を独立に検証済みとは扱わない。 |
| 作品名と画面比率、上映時の説明 | [比較ページの原稿](../src/template.html) はIMDbの作品別仕様、KINENOTE、[TOHOシネマズ](https://www.tohotheater.jp/distributor/006/toy5-screenx.html)・[109シネマズ](https://109cinemas.net/news/9796.html) の案内等を参照。タイトルや比率を記し、作品の本編画像やポスターは掲載していない。独自の見え方の説明と公式発表を区別する。 |
| 館内写真からの判断 | [シアタス調布](../data/theaters/13-tokyo/aeoncinema-chofu.json) は[記事の写真](https://www.nire.com/2017/10/theatus-4dx-ajin-part2/) から比率を判断。画像を掲載せず、根拠と限界を記した。取得時の保存・解析方法は判断保留。 |
| 外部記事、比較表、投稿 | [映画の時間](https://movie.jorudan.co.jp/about/) の権利に関する記載は無断転載・改変等を制限。[ウィキメディア利用規約](https://foundation.wikimedia.org/wiki/%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) の再利用条項は文章・画像で条件が異なる。PR TIMES掲載の発表、ブログ、note、Xも原文・表・画像の再配布は認められたと扱わない。[千葉ニュータウン](../data/theaters/12-chiba/us-cinemas-chiba-newtown.json) は転載資料を参照しており、発表元の原資料を優先して探す。判断保留。 |
| 情報提供・訂正 | 画面ではXの投稿作成画面を開く。投稿や添付写真を自動掲載する処理はない。提供された事実を再確認し、投稿文・写真・個人情報は無断で転記しない。[#54](https://github.com/munierujp/sukuera/issues/54) の受付文にも反映する。 |

### 過去の取り込みと現在の表示

- **要対応**。初期の4DX一覧の作成時には[シネマビューの4DX一覧](https://cinemaview.jp/format/4dx/) に由来する58件の保存データを読み込む処理があった。後続の座席数照合に使った18件は現行値とすべて一致する。現行の確認方法は16件が「公式資料の照合」、USシネマのパルナ稲敷・ちはら台は「保存資料の照合」。一致だけで転載や独立検証の有無は判断できない。現行JSONに同サイトのURLはない。[同サイトの「データの出典」](https://cinemaview.jp/) は作成元の説明で、一覧の再配布許諾は確認できなかった。Dolbyの館別ページをまとめて取得する調査処理も記録に残っている。
- **要対応**。[パルナ稲敷](../data/theaters/08-ibaraki/us-cinemas-palna-inashiki.json) の保存した館別案内は4DXが84席。[共通URL](https://uscinemas.jp/theater-guide/) の直接閲覧では112席・11.5×6.0mが表示され、[ちはら台](https://uscinemas.jp/theater-guide-chiharadai/) と同じ。劇場選択の状態によって案内が変わる可能性があるため、[劇場トップ](https://uscinemas.jp/category/palnalnashiki/) からの遷移手順と対象館を確認する。共通URL上の数字だけでは値を上書きしない。
- **判断保留**。制作時に劇場公式ページの応答とタイトルを一括確認した処理、シネファボの検索結果を取得し劇場・スクリーンのリンクを照合した処理、映画.comの劇場URL一覧、Xの投稿に対応する保存データが残っていた。後二者の取得経路や許諾は特定できない。現在の配信・ビルドではローカルのデータから画面を作る。閲覧時にこれらの外部サービスから記事や口コミを一括取得する実装は確認されなかった。
- [#89](https://github.com/munierujp/sukuera/issues/89) で原資料と照合し、出典や確認日を必要に応じて直す。[#43](https://github.com/munierujp/sukuera/issues/43) のCSV・JSON配布では、根拠が未整理の文章・表・画像を一括利用できるようにしない。

## リンク・自動取得・AI利用に関する条件

[リンクの生成](../src/render.mjs) と [一覧の操作](../src/app.js) を確認した。劇場、座席表、PDF、参考記事は外部ページを開く。リンク先の座席図・PDF・地図・投稿をページに埋め込んだり、ファイルとして同梱したりする処理は確認されなかった。リンクに添える画像は[別に配布している](service-icons.md)。

| 対象 | 該当箇所と判断 |
| --- | --- |
| イオンシネマ | [リンクについて 2](https://www.aeoncinema.com/sitepolicy/) に無断リンクを禁止する記載。劇場ページと別ホストの座席表への適用・許可の有無は判断保留。 |
| TOHOシネマズ | [ウェブサイトへのリンクについて](https://www.tohotheater.jp/info/help.html) はインターネット上のページからのリンクを認め、フォームでの連絡を依頼。連絡状況とオフラインで開くHTMLの扱いは判断保留。 |
| HUMAXシネマズ | [当ウェブサイトへのリンクについて](https://humax-cinema.co.jp/sitepolicy/) は原則トップページを指定。館別リンクは判断保留。 |
| Google マップ | [Maps URLs の検索](https://developers.google.com/maps/documentation/urls/get-started?hl=ja) に従い都道府県と劇場名を検索語にする。地図画像や取得結果を配布しない。問題なし。 |
| IMDb | [利用条件](https://www.imdb.com/conditions/) の「Linking to IMDb.com」と「Robots and Screen Scraping」を区別。作品別仕様への文字リンクを掲載。収集ツールの利用は制限される。過去の取得経路は判断保留。 |
| X | [利用規約のサービス利用上の制限](https://legal.x.com/assets/tos/ja/2026-10-09/x-terms-of-service-2026-10-09.pdf#page=8) は無許可のスクレイピングを制限。投稿へのリンク・投稿作成画面の起動と取得行為を区別。過去の保存経路は判断保留。 |
| note | [AI学習への意向表明](https://www.help-note.com/hc/ja/articles/43414600875673) は投稿者ごとの設定。記事へのリンク、生成AIへの入力、モデル学習を区別する。各記事の設定・利用条件は判断保留。 |
| LiveWalker、ユナイテッド・シネマの資料配信、映画.com | 制作時の [LiveWalker](https://www.livewalker.com/robots.txt)・[資料配信ホスト](https://img.unitedcinemas.jp/robots.txt) の記録には `ai-train=no` と特定クローラーへの拒否指定あり。[映画.com](https://eiga.com/robots.txt) にもGPTBot・ClaudeBotの拒否指定があった。取得当時に使ったクライアントや他ホストへの適用は判断保留。 |

規約上の要請と法令上の禁止は分けて扱う。[RFC 9309 第1節](https://www.rfc-editor.org/rfc/rfc9309.html#section-1) に従い、robots.txt はクローラーへの指示として読む。通常のリンクや画像再配布の許諾を示すものではない。[リンク検査 #44](https://github.com/munierujp/sukuera/issues/44) は対象ホスト・パス・利用者識別子・目的ごとに最新の規約と指示を確認し、自動取得が制限されている箇所は対象から外す。

## 画像とフォント

| 対象 | 取得元と配布状況 |
| --- | --- |
| [比較画像](../assets/landscape.jpg) | 制作時の保存画像と一致（2026-12-25の保存記録）。原作者、取得日、撮影・生成の別、利用条件は不明。正面・側面の比較に切り抜きや変形を使う。サイト・ZIPにJPEG、単体HTMLにBase64で収録。**判断保留**。 |
| [OGP](../public/sukuera-ogp.png) | [#68](https://github.com/munierujp/sukuera/pull/68) で更新。劇場の作画用スクリプトとヒラギノ角ゴシックW9の使用記録あり。サイト・ZIPにPNG、単体HTMLは画像URLを参照。書体の入手経路と適用契約は**判断保留**。[#30](https://github.com/munierujp/sukuera/issues/30) で再生成手順に記録する。 |
| フォント | CSSの端末フォント指定とPNG内の描画を確認。フォントファイルの配布は確認されなかった。[Appleの使用許諾例 第2条E](https://images.apple.com/legal/sla/docs/macOS27.pdf#page=64) では表示・印刷と埋め込みの条件が異なる。制作端末の版とフォント固有の条件を確認する。 |
| READMEの[リスト](screenshots/list.png)・[カード](screenshots/cards.png) | 自サイトの画面。両方に劇場・映画.com・シネファボのアイコンが写っている。GitHubで公開。配信用ZIPと単体HTMLの画像には含めていない。アイコンを置き換えた際は再撮影する。**要対応**。 |

## ライセンスと配布経路

[README](../README.md) は [MIT](../LICENSE) と第三者の権利帰属を案内している。スクエラのライセンスで第三者の商標や素材を改めて許諾することはできない。個別の利用条件と必要な表示を引き継ぐ。

- **サイト・ZIP**。[prepare.mjs](../scripts/prepare.mjs) が `comparison/LICENSE.txt` にコピーするのはスクエラのMITのみ。[package.mjs](../scripts/package.mjs) は静的出力をまとめてZIPにする。公開成果物とv0.5.0のZIPの両方でLucideの6種の名前（ヘルプ・ページ切り替え・テーマ）とTailwind CSS 4.3.5の短いライセンス表示を確認した。VueやLucide等の権利者名と許諾文一式は見つからなかった。
- **要対応**。[Lucide License](https://lucide.dev/license) は著作権表示・許諾文の保持を求め、Feather由来分も区別する。[VueのFAQ](https://vuejs.org/about/faq.html) と [MITの条件](https://opensource.org/license/mit) に従い、配布するコードの複製・重要部分に必要な表示を確認する。依存一覧だけで同梱対象を決めず、出力に残るNuxtやCSS等もバージョン別に [#86](https://github.com/munierujp/sukuera/issues/86) で確認する。
- **単体HTML**。[build.mjs](../build.mjs) から生成し、スクエラのMITを含む。Nuxtのバンドルとは別に、埋め込まれたSVG・画像に必要な権利表記と再配布条件を確認する。
- **再確認方法**。`npm run build` 後に `.output/public/`、解凍したZIP、単体HTMLをそれぞれ確認する。今回の比較では、[台帳](service-icons.md) の17ファイルと比較画像のバイト列をサイト・ZIPの `comparison/` と照合し、各ファイルのBase64文字列が単体HTMLにもあることを確認した。権利表記はライセンスファイルに加え、JS・CSS・HTML内の権利者名、許諾文、ライセンスコメントも調べた。
