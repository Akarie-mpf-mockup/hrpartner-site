# hrpartner-site

HRパートナーのサービスサイト。公開先 **https://hrpartner.robottte.com/**

## 12月改修案

採用責任者が、応募経路ごとの数字をどう読み、何を外部に任せるかを検討するサイト。
React 18 と Vite 5 で制作。開発中は src/main.jsx から表示し、公開用ビルドは scripts/build.mjs で同じ src/Site.jsx をページごとの静的HTMLに変換する。本文、FAQ、ページ内移動はJavaScript不要。サイトマップも同じページ一覧から生成する。旧 App.jsx 以下は今回のビルドに含めない。

- src/offer.js でサービス内容・費用・診断の説明を更新する。12月の紹介資料改修版11頁に合わせて個別見積もりとし、12頁の試算や個社の提案価格を共通条件にしない。
- 匿名実績は紹介資料9・10頁に対応。トップは src/flow.html、応募数と面接予約・採用数は src/Site.jsx の results を使用。川は記事内の数字から描画する。利用法人の社名・ロゴは確認版と公開版のどちらにも掲載しない。
- 資料請求は共通フォーム。配布版の更新は別管理。診断申込みは既存の資料請求サービスの /api/diagnoses を使用する。バックエンドと社内アクセス設定を先に反映し、認証と受信を確認する。ローカルファイルの確認版は送信しない。
- HRチャットの本番公開と到達確認後に限り、ビルド時の VITE_HRCHAT_LIVE=true でリンクを切り替える。既定では共通フォームを案内する。旧 #chat も残す。

## 開発

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ を生成
```

## デプロイ

`main` に push すると `.github/workflows/deploy.yml` が走り、GitHub Pages へ自動反映されます。
**プレビュー環境はありません。** 下書きは別ブランチで持ち、完成してから `main` に入れてください。

## DNS（お名前.com）

| レコード | ホスト名 | 値 |
|---|---|---|
| CNAME | `hrpartner` | `akarie-mpf-mockup.github.io.` |

`robottte.com` の apex の A レコードは触りません（コーポレートサイト用）。
