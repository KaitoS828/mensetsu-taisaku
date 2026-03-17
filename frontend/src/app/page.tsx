"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface SessionSummary {
  id: string;
  mode: string;
  score: string | null;
  created_at: string;
  message_count: number;
}

const modeInfo = {
  normal: { label: "普通", color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20", desc: "穏やかな面接官。基本的な質問から始まり、リラックスした雰囲気で進みます。" },
  strict: { label: "やや厳しい", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", desc: "深掘りが多め。曖昧な回答には追加質問。具体性を求められます。" },
  demon: { label: "鬼", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", desc: "圧迫面接。厳しいツッコミ、矛盾を見逃しません。技術的詳細も突っ込みます。" },
  personal: { label: "パーソナル深掘り", color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", desc: "人柄・価値観・行動特性を深掘り。転職理由・志望動機・自己PRを徹底的に掘り下げます。" },
};

export default function Home() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);

  useEffect(() => {
    fetch("/api/history")
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setSessions(data); })
      .catch(() => {});
  }, []);

  const completedCount = sessions.filter((s) => s.score).length;
  const avgMessages = sessions.length > 0 ? Math.round(sessions.reduce((a, s) => a + s.message_count, 0) / sessions.length) : 0;

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-12 pt-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm mb-6">
          エンジニア転職特化
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold mb-4">
          <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            面接マスター
          </span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
          AIが面接官となり、あなたの回答をリアルタイムで評価。
          <br />4つのモードで、本番さながらの模擬面接を何度でも練習できます。
        </p>
        <Link
          href="/setup"
          className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/25 text-lg"
        >
          模擬面接を始める
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Stats */}
      {sessions.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center">
            <p className="text-3xl font-bold text-white">{sessions.length}</p>
            <p className="text-sm text-gray-500 mt-1">総練習回数</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center">
            <p className="text-3xl font-bold text-cyan-400">{completedCount}</p>
            <p className="text-sm text-gray-500 mt-1">フィードバック済み</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center">
            <p className="text-3xl font-bold text-white">{avgMessages}</p>
            <p className="text-sm text-gray-500 mt-1">平均やりとり数</p>
          </div>
        </div>
      )}

      {/* Mode cards */}
      <h2 className="text-xl font-bold mb-4 text-gray-200">面接官モード</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {(["normal", "strict", "demon", "personal"] as const).map((mode) => {
          const info = modeInfo[mode];
          return (
            <div
              key={mode}
              className={`${info.bg} border ${info.border} rounded-xl p-6 hover:scale-[1.02] transition-transform`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">
                  {mode === "normal" ? "😊" : mode === "strict" ? "🤔" : mode === "demon" ? "👹" : "🔍"}
                </span>
                <h3 className={`text-lg font-bold ${info.color}`}>{info.label}</h3>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">{info.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Features */}
      <h2 className="text-xl font-bold mb-4 text-gray-200">主な機能</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {[
          { icon: "🎤", title: "音声入力対応", desc: "マイクボタンで音声入力。実際の面接のように声で回答練習" },
          { icon: "📄", title: "書類アップロード", desc: "職務経歴書・履歴書をAIが読み取り、内容に基づく質問を生成" },
          { icon: "🏢", title: "企業情報連携", desc: "志望企業のURLをスクレイピングし、企業に特化した質問を生成" },
          { icon: "📊", title: "詳細フィードバック", desc: "S〜Dランク評価、NGワード検出、具体的な改善アドバイス" },
        ].map((f) => (
          <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex gap-4">
            <span className="text-2xl">{f.icon}</span>
            <div>
              <h3 className="font-semibold text-white mb-1">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
