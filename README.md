# hrpartner-site

HRパートナーのサービスサイト。公開先 **https://hrpartner.robottte.com/**

## 2026年12月29日の人物モーダル

承認済み01画面（人物モーダル版 SHA256 `9afbf6f1d27a3f3a5b42d697ed91bc091b55817a0f1051b13f5597c01817c20b`）を反映。トップは施設別課題の入口、濃紺の人物図、6つの相談状況から構成します。人物はAからFへ段階的に輪郭を濃くし、ホバー・フォーカスで短い概要、クリック・タップで詳細dialogを開きます。dialog内の直接選択・前後移動、Escape、フォーカス復帰、背景スクロール抑制を実装しています。

`public/partner/editorial.css` は承認版の文字組みと人物・dialog表示です。JSと同様にビルド時の内容ハッシュでキャッシュを更新します。問い合わせは既存contact.js、記事生成と配信は既存workflowを継続します。比較画面と試作用フォームは公開しません。

`tests/person-modal.cjs` は153の人物操作、`tests/person-modal-pages.cjs` は主要ページ・相談内容引継ぎ、`tests/partner-release.cjs` は問い合わせAPI置換・記事・JS無効時表示を検証します。PARTNER_URL、PARTNER_EVIDENCE、PLAYWRIGHT_MODULE、CHROMIUM_PATHを指定して実行します。実問い合わせは送信しません。

## 2026年12月28日の01案

トップと主要ページは、承認済み01案の `src/partner.html` と `public/partner/` を使用します。従来の記事URLと定期公開処理は継続します。`scripts/build-partner.mjs` はビルド時の記事一覧を操作画面にも渡し、トップ・分析例・価格・相談・会社概要等を生成します。画面内の移動はhashで保持し、直接URL・戻る・進む・再読込に対応します。JavaScript無効時は従来の静的本文と問い合わせ先を表示します。

採用済み画面の基準SHA256は `44901941e283437e47253443a097893d03bc6f808488c2e8dcfa1d33b64c1cc9`。図解カード、6段階の人物、専門チーム、価格、相談とシミュレーションを継承。比較用画面と非送信フォームを一般公開の操作から除外しました。ロゴは「パートナー」を大きくしています。

`public/partner/contact.js` は既存の `/api/diagnoses` を使用します。無料・有料区分のAPI値は保持し、画面表示は採用の現在地レビュー／採用戦略プランニングです。試算を添付した場合だけスナップショットを送信し、自由入力へ追記します。添付なしではsimulationはnullです。入力を変更しない再送には同じIdempotency-Keyを使用し、savedと受付IDの両方を確認してから完了表示します。入力内容は解析イベントに含めません。

`src/published-articles.json` は既に公開された20記事のローカルビルド用本文です。定期公開で取得した記事は同じslugを上書きし、新規記事も一覧に追加します。非公開の下書きは含みません。

回帰検査：`tests/partner-verify.cjs`、`partner-verify-cards.cjs`、`partner-verify-design.cjs`、`partner-release.cjs`。PLAYWRIGHT_MODULE、CHROMIUM_PATH、PARTNER_EVIDENCEを環境に合わせて指定します。PARTNER_URLの既定はローカル8938。原文比較にはPARTNER_BASELINE_ROOTで承認前の比較用HTMLの保管フォルダーを指定します。問い合わせPOSTはテスト内で置き換え、外部へ送信しません。

戻す場合は最新mainを確認し、本リリースのcommitだけをrevertしてください。定期公開された記事や別の更新を過去版へ強制的に戻さないでください。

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

人物のA〜Fは別々の架空例で、集計値との対応はありません。ホバーは短い概要の一時表示、クリック・タップは詳細モーダルの表示です。冒頭の演出は同じタブでは一度だけ再生し、スキップと端末の動き抑制設定に対応します。固定・再生・停止・設定の操作欄は表示せず、人物情報は×で閉じます。粒子の自動移動は短時間で終了します。元の実績記事は「A社の採用データと改善例を見る」に保持しています。

`npm run build` 後の dist をローカルHTTPサーバーで配信し、Playwrightを用意して `node tests/funnel.browser.cjs` を実行します。`FUNNEL_URL` で検査URL、`PLAYWRIGHT_MODULE` と `CHROMIUM_PATH` で既存の検査環境、`FUNNEL_EVIDENCE` で任意の証拠保存先を指定できます。既定URLは `http://127.0.0.1:8924/`。検査はフォームを送信しません。画面検査は独立したChromiumで実行し、モバイルはエミュレーションです。


スクロールの接続帯と工程線は public/story-flow.js・story-flow.css が担当します。本文を隠したり移動させたりせず、標準スクロールの位置に応じて線だけを描画します。動きを減らす端末設定では静止表示です。`tests/story-flow.browser.cjs` で4画面幅・明暗配色、順逆スクロール、端末設定切替、JSなしの本文、既存フォーム保持を確認できます。証拠の保存先とブラウザー指定は人物検査と共通です。

## 2026年12月29日の文言改稿

トップ・分析例・人物詳細・相談フォームを、対象と操作結果が伝わる文言に改稿。価格、実績値、期間、サービス名、記事原文とAPIは保持しています。長い見出しは意味のまとまりで改行し、狭幅の表示を調整しています。

`tests/reader-wording.cjs` は62ページと詳細モーダル・試算等を指定幅で撮影し、表示本文と見出しを保存します。既定1440/390幅、`WORDING_WIDTHS`で変更可能。`PARTNER_EVIDENCE`へ保存し、問い合わせは送信しません。意味・事実の照合と画像の目視レビューは実行者が別途行います。
