# 面接マスター - エンジニア転職面接対策アプリ

AI面接官と模擬面接を行い、リアルタイムフィードバックで面接力を鍛えるWebアプリケーション。

## 主な機能

### 4つの面接官モード
| モード | 面接官 | 特徴 |
|--------|--------|------|
| 普通 | 田中部長 | 穏やかな雰囲気。基本的な質問から。初心者向け |
| やや厳しい | 佐藤マネージャー | 技術+パーソナル深掘り。曖昧な回答には追加質問 |
| 鬼 | 鬼塚取締役 | 圧迫面接。矛盾を見逃さず技術詳細も突っ込む |
| パーソナル深掘り | 山本人事部長 | 人柄・価値観・行動特性を徹底的に掘り下げ |

### 入力・準備機能
- **職務経歴書・履歴書**: ファイルアップロード（PDF/TXT）またはテキスト貼付
- **ポートフォリオ**: 制作物の技術・機能・工夫した点を記載
- **志望企業の情報**: テキスト入力 or URLスクレイピングで自動取得
- **求人詳細**: 求人票の必須/歓迎スキル・業務内容を入力
- **練習したい質問**: 苦手な質問を入力すると面接中に優先的に質問
- **プロファイル保存**: 入力内容を名前付きで保存・復元（自動保存あり）

### 面接・フィードバック
- **SSEストリーミング**: リアルタイムで面接官の応答を表示
- **音声入力**: Web Speech APIによるマイク入力（Chrome推奨）
- **経過時間タイマー**: 面接の所要時間を表示
- **詳細フィードバック**: S〜Dランク評価、良い点・改善点、NGワード検出、回答改善アドバイス
- **練習履歴**: 過去のセッション一覧、会話内容の閲覧、モード別フィルター

### 面接ガイド組み込み
- 未経験エンジニア市場のリアル
- NG回答 → 評価される回答への変換例
- 開発エンジニアの技術知識（MVC、オブジェクト指向、GET/POST等）
- 回答テンプレート（自己紹介、転職理由、キャリアビジョン等）
- NGワード自動検出（フリーランス、体調、メンタル等）
- 面接マナー・注意点

## 技術スタック

| | 技術 | ポート |
|---|---|---|
| Frontend | Next.js 15 + Tailwind CSS 4 + TypeScript | 3032 |
| Backend | FastAPI + LangChain + Gemini 2.0 Flash | 8003 |

## セットアップ

### 1. Gemini API キーの設定

```bash
# backend/.env
GEMINI_API_KEY=your_api_key_here
```

### 2. 起動

```bash
# 一括起動
bash start.sh

# または個別起動
# Backend
cd backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt
uvicorn app.main:app --port 8003 --reload

# Frontend
cd frontend && npm install && npm run dev
```

### 3. アクセス

http://localhost:3032

## ディレクトリ構成

```
interview-prep/
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── page.tsx          # ホーム
│       │   ├── setup/page.tsx    # 面接準備（設定画面）
│       │   ├── interview/page.tsx # 模擬面接（チャット）
│       │   └── history/page.tsx  # 練習履歴
│       ├── components/
│       │   ├── ChatMessage.tsx
│       │   ├── VoiceInput.tsx
│       │   ├── FileUpload.tsx
│       │   ├── ModeSelector.tsx
│       │   ├── Timer.tsx
│       │   └── FeedbackModal.tsx
│       └── hooks/
│           ├── useInterview.ts
│           └── useVoiceInput.ts
├── backend/
│   └── app/
│       ├── main.py
│       ├── routers/
│       │   ├── interview.py     # 面接開始・チャット・フィードバック
│       │   ├── upload.py        # 書類アップロード
│       │   ├── company.py       # 企業情報スクレイピング
│       │   └── history.py       # セッション履歴
│       ├── services/
│       │   ├── gemini.py        # Gemini AI連携
│       │   └── scraper.py       # Webスクレイパー
│       ├── models/schemas.py
│       └── data/
│           └── interview_guide.py # 面接ガイド・NGワード
└── start.sh
```
