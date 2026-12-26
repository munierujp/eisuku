# スクエラのリポジトリと独自ドメインの移行

本番の配信先は GitHub Pages のままです。旧サイトの URL は廃止し、新 URL への転送は行いません。リポジトリの改名、Pages の独自ドメイン変更、DNS の更新はマージ後に別途行います。

| 対象 | 移行前 | 移行後 |
| --- | --- | --- |
| GitHub | `munierujp/eisuku` | `munierujp/sukuera` |
| サイト | `https://eisuku.munieru.app/` | `https://sukuera.munieru.app/` |
| 次回配布する ZIP | `eisuku-site.zip` | `sukuera-site.zip` |

## 切り替え前

1. サイト名と OGP 画像の変更を先に公開する。公開に成功したコミット、Pages の設定、旧 DNS レコードと TTL を控える。復旧用にこのコミットの静的サイト一式を保存する。
2. 新しいリポジトリ名が空いていることを確認する。リポジトリ ID は `gh api repos/munierujp/eisuku --jq .id` で調べ、公開ワークフローの条件と照合する。
3. [ドメインの所有権確認](https://docs.github.com/ja/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)を推奨する。旧ドメインの CNAME は Pages から登録を外す前に削除し、GitHub Pages を向いたまま放置しない。新ドメインの証明書が発行されるまでサイトを開けない場合がある。

## 公開

1. 移行 PR の比較先が `main` で、表示名の変更が重複していないことを確認する。検査が通ったらマージし、リポジトリ ID を条件とする公開ワークフローが動くことを確認する。
2. GitHub の Settings → General で同じリポジトリを `sukuera` に改名する。旧名を別のリポジトリに再利用しない。HTTPS で取得した作業コピーでは `git remote set-url origin https://github.com/munierujp/sukuera.git` を実行する。
3. Settings → Pages で独自ドメインに `sukuera.munieru.app` を登録する。DNS で `sukuera` の CNAME が `munierujp.github.io` を指していることを確認し、未設定の場合のみ追加する。GitHub の DNS 検査と証明書の発行を確認し、Enforce HTTPS を有効にする。
4. 新 URL の一覧、アスペクト比比較、画像、フッターのリンク、情報提供の投稿文を確認する。GitHub の About に新 URL、[package.json](../package.json) の `description` と同じ短い説明文と Topics（候補は `cinema`、`imax`、`screenx`、`4dx`、`nuxt`）を設定する。既存の Issue、PR、過去のリリースが開くことも確認する。

## 切り替え後の確認

新 URL で各ページと共有画像が HTTPS で 200 を返すこと、旧サイトの CNAME が残っていないことを確認する。リリースノートに改名と新 URL を記載し、過去の配布物は残す。

```sh
curl -fsSI https://sukuera.munieru.app/
curl -fsSI https://sukuera.munieru.app/aspect-ratio/
curl -fsSI https://sukuera.munieru.app/sukuera-ogp.png
dig +short eisuku.munieru.app CNAME
```

## 切り戻し

旧サイトに戻す場合は、新ドメインの CNAME を削除し、Pages に旧ドメインを再登録してから旧 DNS レコードを復元する。保存した静的サイトを再公開し、HTTPS での表示を確認する。リポジトリの改名を維持する場合は、ソースでも公開 URL を旧ドメインに戻し、GitHub へのリンクには新しいリポジトリ名を使う。

参考資料は [GitHub のリポジトリ改名](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository)、[Pages の独自ドメイン設定](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)。
