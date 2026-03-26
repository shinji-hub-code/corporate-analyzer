# CorpLens -- AI企業分析プラットフォーム

日本企業の財務データを収集・分析し、AIによる投資分析レポートを自動生成する SaaS プラットフォームです。

<!-- TODO: スクリーンショットを追加 -->
<!-- ![CorpLens ダッシュボード](./docs/screenshots/dashboard.png) -->

---

## 機能一覧

### 企業検索・データ管理
- EDINET 連携による企業データの自動取得
- セクター・業種別の企業検索
- ティッカーシンボルによる個別企業情報の表示
- 過去5年分の財務データ（損益計算書・貸借対照表・指標）

### 財務分析
- **FINANCIAL 分析** -- 収益性・成長性・安定性の定量分析
- **COMPETITIVE 分析** -- 同業他社との比較分析
- **FULL 分析** -- 上記を統合した総合分析（BASIC プラン以上）
- チャートによる財務トレンド可視化（Recharts）

### AI レポート生成（PRO プラン限定）
- OpenAI GPT-4o による詳細分析レポートの自動生成
- エグゼクティブサマリー / SWOT分析 / 投資判断考察を含む構成
- バックグラウンド生成（ステータス: GENERATING → COMPLETED）
- レポート履歴の管理

### ニュース連携
- 企業名に基づくリアルタイムニュース取得
- 過去30日間のニュース検索

### 認証・課金
- Google / GitHub OAuth によるソーシャルログイン（NextAuth.js）
- Stripe によるサブスクリプション管理
- カスタマーポータルでのプラン変更・キャンセル

---

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フレームワーク | Next.js 14 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS |
| データベース | PostgreSQL (Supabase) |
| ORM | Prisma |
| 認証 | NextAuth.js v4 |
| 決済 | Stripe |
| AI | OpenAI GPT-4o |
| チャート | Recharts |
| 状態管理 | TanStack Query (React Query) |
| バリデーション | Zod |
| デプロイ | Vercel |

---

## セットアップ手順

### 前提条件

- Node.js 18 以上
- PostgreSQL データベース（Supabase 推奨）
- Stripe アカウント
- OpenAI API キー

### 1. リポジトリのクローン

```bash
git clone https://github.com/your-username/corporate-analyzer.git
cd corporate-analyzer
```

### 2. 依存パッケージのインストール

```bash
npm install
```

### 3. 環境変数の設定

`.env` ファイルをプロジェクトルートに作成し、以下の変数を設定してください。

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/corporate_analyzer"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-here"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# GitHub OAuth
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_BASIC="price_..."
STRIPE_PRICE_PRO="price_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# OpenAI
OPENAI_API_KEY="sk-..."

# News API (optional)
NEWS_API_KEY="your-news-api-key"
```

### 4. データベースのセットアップ

```bash
# Prisma クライアントの生成
npm run prisma:generate

# マイグレーションの実行
npm run prisma:migrate

# (任意) シードデータの投入
npm run prisma:seed
```

### 5. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) にアクセスしてください。

### 6. Stripe Webhook のローカルテスト

```bash
# Stripe CLI のインストール後
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

---

## デプロイ手順（Vercel 推奨）

### 1. Vercel にインポート

[Vercel](https://vercel.com) にログインし、GitHub リポジトリを接続してプロジェクトをインポートします。

### 2. 環境変数の設定

Vercel ダッシュボードの Settings > Environment Variables から、上記の環境変数をすべて設定してください。

### 3. データベース接続

Supabase などの PostgreSQL サービスの接続文字列を `DATABASE_URL` に設定します。

### 4. Stripe Webhook エンドポイントの登録

Stripe ダッシュボードで Webhook エンドポイントを登録してください。

```
URL: https://your-domain.vercel.app/api/stripe/webhook
イベント:
  - checkout.session.completed
  - customer.subscription.updated
  - customer.subscription.deleted
  - invoice.payment_failed
```

### 5. デプロイ

```bash
# Vercel CLI を使う場合
npx vercel --prod
```

---

## プラン・料金体系

| 機能 | FREE | BASIC | PRO |
|------|------|-------|-----|
| 企業検索 | 可 | 可 | 可 |
| FINANCIAL 分析 | 可 | 可 | 可 |
| COMPETITIVE 分析 | 可 | 可 | 可 |
| FULL 分析 | -- | 可 | 可 |
| AI レポート生成 | -- | -- | 可 |
| 月間分析回数 | 3回 | 20回 | 無制限 |
| 料金 | 無料 | 月額 980円 | 月額 2,980円 |

---

## API 仕様の概要

### 企業関連

| メソッド | パス | 説明 |
|---------|------|------|
| GET | `/api/companies` | 企業検索（q, sector, limit） |
| POST | `/api/companies` | 企業データ登録・更新 |
| GET | `/api/companies/:ticker` | 企業詳細（財務データ含む） |

### 分析

| メソッド | パス | 説明 |
|---------|------|------|
| POST | `/api/analysis` | 分析実行（FINANCIAL / COMPETITIVE / FULL） |
| GET | `/api/analysis/:id` | 分析結果取得 |

### レポート

| メソッド | パス | 説明 |
|---------|------|------|
| POST | `/api/report` | AI レポート生成開始（PRO 限定） |
| GET | `/api/report/:id` | レポート取得（生成状況含む） |

### ニュース

| メソッド | パス | 説明 |
|---------|------|------|
| GET | `/api/news` | 企業関連ニュース取得（companyName, days） |

### 認証

| メソッド | パス | 説明 |
|---------|------|------|
| GET/POST | `/api/auth/[...nextauth]` | NextAuth.js ハンドラー |

### 決済（Stripe）

| メソッド | パス | 説明 |
|---------|------|------|
| POST | `/api/stripe/checkout` | チェックアウトセッション作成 |
| POST | `/api/stripe/portal` | カスタマーポータル作成 |
| POST | `/api/stripe/webhook` | Webhook 処理 |

---

## ライセンス

MIT License

Copyright (c) 2024 CorpLens

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
