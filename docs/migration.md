# スクエラのリポジトリと独自ドメインの移行

本番の配信先は GitHub Pages のままです。PR を作っただけでは、GitHub のリポジトリ名、Pages の独自ドメイン、DNS、旧 URL の転送設定は変わりません。

| 対象 | 移行前 | 移行後 |
| --- | --- | --- |
| GitHub | `munierujp/eisuku` | `munierujp/sukuera` |
| サイト | `https://eisuku.munieru.app/` | `https://sukuera.munieru.app/` |
| 次回配布する ZIP | `eisuku-site.zip` | `sukuera-site.zip` |

## 切り替え前

1. サイト名と OGP 画像の変更を先に公開する。公開に成功したコミット、Pages の設定、旧 DNS レコードと TTL を控える。復旧用にこのコミットの静的サイト一式を保存する。
2. 新しいリポジトリ名とサブドメインが空いていること、GitHub でドメインの所有権を確認できていることを確かめる。リポジトリ ID は `gh api repos/munierujp/eisuku --jq .id` で調べ、公開ワークフローの条件と照合する。
3. 旧ドメインで HTTPS と転送を扱える配信先を用意する。新ドメインの証明書が有効になるまでは、旧ドメインから前の静的サイトを配信できるようにしておく。旧ドメインの DNS を切り替えたら、変更前の TTL が過ぎ、旧 URL で引き続きサイトが開くことを確かめる。

## 公開

1. 移行 PR の比較先が `main` で、表示名の変更が重複していないことを確認する。検査が通ったらマージし、リポジトリ ID を条件とする公開ワークフローが動くことを確認する。
2. GitHub の Settings → General で同じリポジトリを `sukuera` に改名する。旧名を別のリポジトリに再利用しない。HTTPS で取得した作業コピーでは `git remote set-url origin https://github.com/munierujp/sukuera.git` を実行する。
3. Settings → Pages で独自ドメインに `sukuera.munieru.app` を登録してから、DNS の `sukuera` に CNAME `munierujp.github.io` を設定する。GitHub の DNS 検査と証明書の発行を確認し、Enforce HTTPS を有効にする。
4. 新 URL の一覧、アスペクト比比較、画像、フッターのリンク、情報提供の投稿文を確認する。GitHub の About に新 URL、[package.json](../package.json) の `description` と同じ短い説明文と Topics（候補は `cinema`、`imax`、`screenx`、`4dx`、`nuxt`）を設定する。既存の Issue、PR、過去のリリースが開くことも確認する。

## 旧 URL からの転送

新 URL での動作確認後に旧ドメインだけで転送を有効にする。例えば旧サイトを Netlify に置く場合は、旧サイトの公開ルートの `_redirects` に次のルールを置く。新しい本番サイトには含めない。

```text
https://eisuku.munieru.app/*  https://sukuera.munieru.app/:splat  302!
```

次のコマンドで旧 URL の転送先にパスとクエリが残り、新 URL が HTTPS で 200 を返すことを確認する。動作が安定したら 302 を 301 に変更する。リリースノートに改名と新 URL を記載し、過去の配布物は残す。

```sh
curl -sSIL https://eisuku.munieru.app/
curl -sSIL 'https://eisuku.munieru.app/aspect-ratio/?source=review'
curl -sSI https://sukuera.munieru.app/sukuera-ogp.png
```

## 切り戻し

新 URL が利用できないときは旧サイトの転送を解除し、保存した静的サイトを旧ドメインで配信する。恒久転送がキャッシュされている場合に備え、新 URL から旧 URL への逆転送は行わない。GitHub の改名を維持する場合はリポジトリへのリンクを残し、公開 URL の設定だけを戻す。Pages の独自ドメインも旧 URL に戻す場合は、先に Pages で登録してから旧 DNS を復元し、HTTPS を再確認する。

参考資料は [GitHub のリポジトリ改名](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository)、[Pages の独自ドメイン設定](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)、[Netlify の転送設定](https://docs.netlify.com/manage/routing/redirects/redirect-options/)。
