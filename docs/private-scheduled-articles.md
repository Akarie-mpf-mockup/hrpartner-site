# 非公開GCS原稿の予約公開

## 動作

`article.md` と `metadata.md` が同じ `seo-xxx/` フォルダーにある記事だけを対象にします。毎日00:00 UTC（日本時間09:00）にGCSから読み込み、未登録記事を記事ID順に次回以降の09:00 JSTへ割り当てます。1日2本を上限とし、予定表は本文を含まない `data/scheduled-articles.json` として自動コミットされます。

通常の `main` デプロイも同じ処理を行うため、予定日時を迎えた記事は通常再デプロイでも公開状態を維持します。未来の記事は `content/column/` にコピーされないので、一覧・詳細URL・サイトマップに出ません。

GCSの原稿は読み取り専用です。公開済み記事はリポジトリの `content/column/` に残り、GCSから再取得した同じ内容と照合します。

## GCSの配置

```text
gs://BUCKET/seo-042/article.md
gs://BUCKET/seo-042/metadata.md
```

`metadata.md` は次のキーを使います。

```md
- SEOタイトル：採用単価を比較する方法
- メタディスクリプション：採用経路ごとの費用を比べる方法を説明します。
```

## 管理者に依頼する設定

### Google Cloud

- 非公開バケットを作成し、GCS URIを決める（例 `gs://hrpartner-private-articles`）。
- GitHub Actions用のサービスアカウントを作成し、対象バケットへ `roles/storage.objectViewer` のみ付与する。
- Workload Identity Federationを作成し、`Akarie-mpf-mockup/hrpartner-site` の `main` からのGitHub Actionsだけをサービスアカウントへ許可する。

### GitHub

`github-pages` EnvironmentのSecretsに以下を登録します。

- `GCP_WORKLOAD_IDENTITY_PROVIDER`: Workload Identity Providerの完全なリソース名
- `GCP_SERVICE_ACCOUNT`: サービスアカウントのメールアドレス
- `HRPARTNER_DRAFTS_GCS_URI`: 非公開GCSバケットのURI

Actionsが予定表を `main` に自動コミットするため、リポジトリのActions設定でWorkflowの書き込み権限を許可してください。ブランチ保護やルールセットでActionsのpushを拒否する場合は、`data/scheduled-articles.json` だけを更新できるGitHub App/PATまたはその例外を管理者が用意してください。

GCSへの実接続、Secrets登録、マージ、本番公開はこのPRでは行いません。
