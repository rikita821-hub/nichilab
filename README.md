# ニチラボ | Niche Lab

Instagramの公開プロアカウントを対象とした、AI活用型のニッチ市場分析ツール。個人開発のMVPを採用向けに整理したソースコード公開版（v27ベース）です。

## 主な機能

- 市場名から競合候補を検索し、公式APIで取得可能な候補を確認（最大8件）
- 最大5アカウント、各25投稿を比較し、反応率・ハッシュタグ・投稿傾向を集計
- OpenAI APIによる分析結果の解釈と施策提案
- 分析履歴の保存・再表示、検索キャッシュ、料金発生前の確認
- Google Trendsの参考情報表示

## 技術構成

| 領域 | 技術 |
| --- | --- |
| UI | React / TypeScript / Tailwind CSS |
| サーバー | Vinext / Next.js API routes / Cloudflare Workers |
| データ | Supabase REST / Cloudflare D1 / Drizzle ORM |
| 外部連携 | OpenAI API / Meta Graph API |
| テスト | Node.js test runner |

`app/page.tsx` が画面、`app/api/` がAPI、`lib/` が分析・検索・集計ロジック、`db/` と `supabase/` がデータ設計、`tests/` が単体テストです。

## 設計上の工夫

- 欠損値をゼロで補完せず、計測可能な投稿のみ集計する。
- 市場機会スコアには最低サンプル数を設定し、需要や市場全体の競合密度と区別する。
- AIの提案は仮説として扱い、検索候補は実際の出典と公式APIで確認する。
- 認証・Origin検証、AES-GCMによる接続情報の暗号化、RLSを利用したデータ設計。
- キャッシュと明示的な操作により不要な有料API呼び出しを抑える。

## 開発方法と制約

Node.js 22.13以上（pnpmの要件も確認）、pnpm 11.25.0。元の環境はChatGPT Sitesであり、認証・コネクタ・ホスティングには環境依存部分があります。

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm test
corepack pnpm typecheck
corepack pnpm build
```

依存導入不要の単体テストは `node --experimental-strip-types --test tests/*.test.mjs` で実行できます。公開用整理後のNode 22.16.0で42件成功。依存導入・型検査・ビルド・外部API接続は今回未検証です。

`.env.example` は必要な設定名の参考です。実際の認証情報はコミットしないでください。公開版では本番接続先・ホスティング識別子を除去し、内部定期更新APIを無効化しています。元の認証は信頼できるSitesゲートウェイを前提とするため、このコードをそのまま一般公開サーバーにデプロイしないでください。独立運用には認証・権限管理・外部URL取得の安全性等の追加検証が必要です。

## 開発アプローチ

生成AIを活用した個人開発プロジェクトです。仕様整理、生成コードの確認、テスト、改善を通じて開発を進めました。公開版はソースレビュー用で、稼働中の本番サービスや実データを配布するものではありません。

第三者ライブラリ・テンプレートのライセンスは各権利者に帰属します。プロジェクト全体の再利用ライセンスは未設定です。
