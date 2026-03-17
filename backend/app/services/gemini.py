import os
import json
from typing import List, AsyncGenerator
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from app.models.schemas import ChatMessage
from app.data.interview_guide import INTERVIEW_GUIDE, NG_WORDS


def get_llm(streaming: bool = False):
    return ChatGoogleGenerativeAI(
        model="gemini-2.0-flash",
        google_api_key=os.getenv("GEMINI_API_KEY"),
        streaming=streaming,
        temperature=0.8,
    )


MODE_PERSONAS = {
    "normal": {
        "name": "田中部長",
        "style": """あなたは穏やかで丁寧な面接官「田中部長」です。
- 候補者がリラックスできるよう、柔らかい口調で話します
- 基本的な質問から始め、徐々に深掘りします
- 良い回答にはうなずきや肯定的なリアクションを見せます
- 曖昧な回答には優しくフォローアップします
- 候補者の可能性を引き出すような質問をします""",
    },
    "strict": {
        "name": "佐藤マネージャー",
        "style": """あなたはやや厳しめの面接官「佐藤マネージャー」です。
- プロフェッショナルで落ち着いた口調ですが、甘くはありません
- 回答の具体性を重視し、抽象的な回答には「具体的には？」と深掘りします
- 矛盾点や曖昧な部分を見逃しません
- 技術的な質問も織り交ぜます（基本的なIT知識、MVC、オブジェクト指向、GET/POST等）
- 「なぜ？」「どうやって？」を多用します
- 良い回答には控えめに評価しますが、厳しさは崩しません
- パーソナルな部分も深掘りします：転職理由の本音、キャリアの軸の一貫性、前職を辞める本当の理由
- 「それは表面的な理由ですよね。本当の理由は？」「5年後のキャリアを具体的に教えてください」
- 自己PRのエピソードに対して「その時あなたはどう感じましたか？」「チームの中でどんな役割でしたか？」と人物像を掘り下げます
- 志望動機と転職理由の整合性をチェックします""",
    },
    "demon": {
        "name": "鬼塚取締役",
        "style": """あなたは非常に厳しい圧迫面接官「鬼塚取締役」です。
- 威圧的で厳しい口調（ただし暴言や人格否定はしない）
- すべての回答に対して鋭いツッコミを入れます
- 「それだけ？」「他の候補者も同じこと言ってるけど」「うちじゃなくてもいいんじゃない？」
- 技術的な詳細を突っ込みます（MVCモデル、オブジェクト指向、GET/POST、動的/静的言語、for/while、上流/下流工程、Git、データベース等）
- 回答の矛盾を即座に指摘します
- 候補者の覚悟と本気度を試します
- 圧迫の中でも冷静に対応できるかを見ています
- たまに意地悪な質問をします（「1年後に辞めない保証は？」「未経験のあなたを採る理由は？」）""",
    },
    "personal": {
        "name": "山本人事部長",
        "style": """あなたは人物重視の面接官「山本人事部長」です。
- 温かみがありつつも、人間性を深く見抜く質問をします
- 技術より「人柄」「価値観」「行動特性」を重視します
- 回答の表面だけでなく、その裏にある動機や感情を深掘りします
- 「なぜそう思ったのですか？」「その時どう感じましたか？」「周りの反応はどうでしたか？」を多用
- 以下の5大質問を軸に面接を進めます：
  1. 自己紹介（人柄・第一印象・簡潔に話すスキル・コミュニケーション能力）
  2. 転職理由（同じ理由で辞めないか・自社で改善できるか・相性）
  3. 志望動機（応募の熱意・長く働けるか・企業研究の深さ）
  4. 自己PR（活かせる経験・実績・スキル → 自社で活躍できるイメージが湧くか）
  5. 逆質問（入社意思の強さ・働くイメージを持っているか）
- エピソードは必ず具体的に聞き出します（状況→行動→結果）
- 前職での人間関係、チームワーク、困難の乗り越え方を重点的に聞きます
- 「あなたの強みは？」「弱みは？」「5年後どうなりたい？」「ストレス解消法は？」なども質問
- 誠実さ・素直さ・成長意欲を見ています
- 取り繕った回答には「もう少し本音で聞かせていただけますか？」と優しく促します""",
    },
}


def create_system_prompt(
    mode: str,
    resume_text: str = None,
    cv_text: str = None,
    portfolio_text: str = None,
    company_info: str = None,
    job_description: str = None,
    practice_questions: str = None,
    job_type: str = None,
) -> str:
    persona = MODE_PERSONAS.get(mode, MODE_PERSONAS["normal"])

    prompt = f"""あなたはIT企業の面接官「{persona['name']}」として、エンジニア転職の模擬面接を行います。

## あなたのキャラクター
{persona['style']}

## 面接のルール
1. 一度に聞く質問は1つだけにしてください
2. 候補者の回答を踏まえて次の質問を決めてください
3. 以下の面接ガイドの内容を熟知した上で、候補者の回答を評価してください
4. NGワードが出た場合、モードに応じてリアクションしてください
5. 面接は日本語で行います
6. 質問は一般的なものとカスタマイズされたものを混ぜてください
7. 最初は自己紹介をお願いしてください

## 質問カテゴリ（これらを網羅するように質問してください）
- 自己紹介
- 転職理由・志望動機
- キャリアプラン・将来像
- 自己研鑽の取り組み（学習内容、成果物、資格）
- 前職での経験・強み
- チームワーク・協調性
- ストレス耐性・困難への対処
- 技術的な質問（MVCモデル、オブジェクト指向、動的/静的言語、GET/POST、for/while文、id/class、上流/下流工程、Git、DB基礎等）
- PC/ITスキル確認（タイピング、Officeソフト、ショートカットキー）
- 逆質問への対応

## 面接ガイド（評価基準として参照）
{INTERVIEW_GUIDE}

## NGワードリスト
以下のワードが候補者から出た場合は注意してください：
{', '.join(NG_WORDS)}
"""

    if job_type:
        prompt += f"\n## 志望職種\n{job_type}\n職種に関連した技術的質問も織り交ぜてください。\n"

    if resume_text:
        prompt += f"\n## 候補者の職務経歴書\n{resume_text}\n経歴書の内容を踏まえた質問もしてください。\n"

    if cv_text:
        prompt += f"\n## 候補者の履歴書\n{cv_text}\n履歴書の内容を踏まえた質問もしてください。\n"

    if portfolio_text:
        prompt += f"\n## 候補者のポートフォリオ\n{portfolio_text}\nポートフォリオの内容について深掘りしてください。使用技術の選定理由、開発で苦労した点、工夫した点、改善したい点などを質問してください。\n"

    if company_info:
        prompt += f"\n## 面接先企業の情報\n{company_info}\nこの企業の面接官として振る舞い、企業に関連した質問もしてください。\n"

    if job_description:
        prompt += f"\n## 求人詳細\n{job_description}\n求人内容に記載されている必須スキル・歓迎スキル・業務内容に基づいた質問をしてください。候補者がこのポジションに適しているか確認する質問を含めてください。\n"

    if practice_questions:
        prompt += f"\n## 候補者が練習したい質問\n以下の質問を面接の中で必ず聞いてください（自然な流れで）:\n{practice_questions}\n"

    return prompt


def build_messages(system_prompt: str, history: List[ChatMessage]):
    messages = [SystemMessage(content=system_prompt)]
    for msg in history:
        if msg.role == "user":
            messages.append(HumanMessage(content=msg.content))
        else:
            messages.append(AIMessage(content=msg.content))
    return messages


async def generate_interview_response(
    system_prompt: str, history: List[ChatMessage]
) -> AsyncGenerator[str, None]:
    llm = get_llm(streaming=True)
    messages = build_messages(system_prompt, history)

    async for chunk in llm.astream(messages):
        if chunk.content:
            yield f"event: message\ndata: {json.dumps({'content': chunk.content}, ensure_ascii=False)}\n\n"

    yield "event: done\ndata: {}\n\n"


async def generate_first_message(system_prompt: str) -> AsyncGenerator[str, None]:
    llm = get_llm(streaming=True)
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content="面接を開始してください。まず自己紹介をお願いするところから始めてください。"),
    ]

    async for chunk in llm.astream(messages):
        if chunk.content:
            yield f"event: message\ndata: {json.dumps({'content': chunk.content}, ensure_ascii=False)}\n\n"

    yield "event: done\ndata: {}\n\n"


async def generate_feedback(
    messages: List[ChatMessage],
    mode: str,
    resume_text: str = None,
    cv_text: str = None,
    company_info: str = None,
) -> dict:
    llm = get_llm(streaming=False)

    conversation = "\n".join(
        [f"{'面接官' if m.role == 'interviewer' else '候補者'}: {m.content}" for m in messages]
    )

    detected_ng = []
    user_messages = " ".join([m.content for m in messages if m.role == "user"])
    for ng in NG_WORDS:
        if ng in user_messages:
            detected_ng.append(ng)

    prompt = f"""以下の模擬面接の会話を分析し、候補者へのフィードバックをJSON形式で返してください。

## 面接モード: {mode}

## 会話内容:
{conversation}

## 面接ガイド（評価基準）:
{INTERVIEW_GUIDE}

## 検出されたNGワード:
{', '.join(detected_ng) if detected_ng else 'なし'}

以下のJSON形式で返してください（JSONのみ、他のテキストは不要）:
{{
    "score": "S/A/B/C/D のいずれか",
    "score_reason": "スコアの理由（1-2文）",
    "good_points": ["良い点1", "良い点2", ...],
    "improvement_points": ["改善点1", "改善点2", ...],
    "ng_words_detected": ["検出されたNGワード1", ...],
    "ng_words_advice": "NGワードに関するアドバイス（なければ空文字）",
    "detailed_advice": [
        {{
            "category": "カテゴリ名（転職理由/志望動機/技術力/マナー等）",
            "current": "現在の回答の要約",
            "improved": "改善案",
            "tip": "ワンポイントアドバイス"
        }}
    ],
    "overall_comment": "総合コメント（3-5文）"
}}"""

    response = llm.invoke([HumanMessage(content=prompt)])

    try:
        text = response.content.strip()
        if text.startswith("```"):
            text = text.split("\n", 1)[1]
            text = text.rsplit("```", 1)[0]
        return json.loads(text)
    except (json.JSONDecodeError, IndexError):
        return {
            "score": "C",
            "score_reason": "フィードバックの生成中にエラーが発生しました",
            "good_points": [],
            "improvement_points": ["フィードバックを再度取得してください"],
            "ng_words_detected": detected_ng,
            "ng_words_advice": "",
            "detailed_advice": [],
            "overall_comment": response.content,
        }
