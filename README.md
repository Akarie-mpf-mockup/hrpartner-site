# hrpartner-site

HRパートナーのサービスサイト。公開先 **https://hrpartner.robottte.com/**

## 12月改修案

採用責任者が、応募経路ごとの数字をどう読み、何を外部に任せるかを検討するサイト。
React 18 と Vite 5 で制作。開発中は src/main.jsx から表示し、公開用ビルドは scripts/build.mjs で同じ src/Site.jsx をページごとの静的HTMLに変換する。本文、FAQ、ページ内移動はJavaScript不要。サイトマップも同じページ一覧から生成する。旧 App.jsx 以下は今回のビルドに含めない。

- src/offer.js でサービス内容・費用・診断の説明を更新する。12月の紹介資料改修版11頁に合わせて個別見積もりとし、12頁の試算や個社の提案価格を共通条件にしない。
- 匿名実績は紹介資料9・10頁に対応。トップは src/flow.html、応募数と面接予約・採用数は src/Site.jsx の results を使用。川は記事内の数字から描画する。トップの人物操作は public/funnel.js・funnel.css、オープニングは public/opening.js が担当する。利用法人の社名・ロゴは確認版と公開版のどちらにも掲載しない。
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

## 採用ファネルの表示確認

人物のA〜Fは別々の架空例で、集計値との対応はありません。ホバーは一時表示、クリック・タップは同じ情報の固定です。冒頭の演出は同じタブでは一度だけ再生し、スキップと端末の動き抑制設定に対応します。固定・再生・停止・設定の操作欄は表示せず、人物情報は×で閉じます。粒子の自動移動は短時間で終了します。元の実績記事は「A社の採用データと改善例を見る」に保持しています。

`npm run build` 後の dist をローカルHTTPサーバーで配信し、Playwrightを用意して `node tests/funnel.browser.cjs` を実行します。`FUNNEL_URL` で検査URL、`PLAYWRIGHT_MODULE` と `CHROMIUM_PATH` で既存の検査環境、`FUNNEL_EVIDENCE` で任意の証拠保存先を指定できます。既定URLは `http://127.0.0.1:8924/`。検査はフォームを送信しません。画面検査は独立したChromiumで実行し、モバイルはエミュレーションです。


スクロールの接続帯と工程線は public/story-flow.js・story-flow.css が担当します。本文を隠したり移動させたりせず、標準スクロールの位置に応じて線だけを描画します。動きを減らす端末設定では静止表示です。`tests/story-flow.browser.cjs` で4画面幅・明暗配色、順逆スクロール、端末設定切替、JSなしの本文、既存フォーム保持を確認できます。証拠の保存先とブラウザー指定は人物検査と共通です。
