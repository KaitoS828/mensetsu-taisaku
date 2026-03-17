"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Session {
  id: string;
  mode: string;
  company_info: string;
  job_type: string;
  created_at: string;
  status: string;
  score: string | null;
  message_count: number;
}

interface SessionDetail {
  id: string;
  mode: string;
  messages: { role: string; content: string; timestamp: string }[];
  feedback: {
    score: string;
    score_reason: string;
    good_points: string[];
    improvement_points: string[];
    ng_words_detected: string[];
    overall_comment: string;
  } | null;
}

const modeInfo: Record<string, { label: string; color: string; bg: string }> = {
  normal: { label: "普通", color: "text-green-400", bg: "bg-green-500/10" },
  strict: { label: "やや厳しい", color: "text-amber-400", bg: "bg-amber-500/10" },
  demon: { label: "鬼", color: "text-red-400", bg: "bg-red-500/10" },
  personal: { label: "パーソナル深掘り", color: "text-purple-400", bg: "bg-purple-500/10" },
};

const scoreColors: Record<string, string> = {
  S: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  A: "bg-green-500/20 text-green-400 border-green-500/30",
  B: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  C: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  D: "bg-red-500/20 text-red-400 border-red-500/30",
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SessionDetail | null>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = () => {
    fetch("/api/history")
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setSessions(data); })
      .catch(() => {});
  };

  const handleExpand = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      setDetail(null);
      return;
    }
    setExpandedId(id);
    const res = await fetch(`/api/history/${id}`);
    const data = await res.json();
    setDetail(data);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("この練習記録を削除しますか？")) return;
    await fetch(`/api/history/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (expandedId === id) {
      setExpandedId(null);
      setDetail(null);
    }
  };

  const filtered = filter === "all" ? sessions : sessions.filter((s) => s.mode === filter);

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">練習履歴</h1>
          <p className="text-gray-500 text-sm mt-1">{sessions.length}件の練習記録</p>
        </div>
        <Link
          href="/setup"
          className="px-5 py-2.5 bg-cyan-600 text-white rounded-xl text-sm hover:bg-cyan-500 transition-colors"
        >
          新しい面接を始める
        </Link>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {[
          { value: "all", label: "すべて" },
          { value: "normal", label: "普通" },
          { value: "strict", label: "やや厳しい" },
          { value: "demon", label: "鬼" },
          { value: "personal", label: "パーソナル" },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${
              filter === f.value
                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                : "bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Sessions */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg mb-2">まだ練習記録がありません</p>
          <p className="text-gray-600 text-sm">模擬面接を始めて、練習記録を残しましょう</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((session) => {
            const mi = modeInfo[session.mode] || modeInfo.normal;
            const sc = session.score ? scoreColors[session.score] || "" : "";
            const isExpanded = expandedId === session.id;

            return (
              <div
                key={session.id}
                className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden"
              >
                {/* Summary row */}
                <div
                  onClick={() => handleExpand(session.id)}
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-800/50 transition-colors"
                >
                  <div className={`px-3 py-1 rounded-lg text-xs font-medium ${mi.bg} ${mi.color}`}>
                    {mi.label}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300 truncate">
                      {session.company_info || session.job_type || "一般面接"}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {new Date(session.created_at).toLocaleString("ja-JP")}
                      {" · "}
                      {session.message_count}件のやりとり
                    </p>
                  </div>

                  {session.score && (
                    <div className={`px-3 py-1 rounded-lg text-sm font-bold border ${sc}`}>
                      {session.score}
                    </div>
                  )}

                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(session.id); }}
                    className="text-gray-600 hover:text-red-400 p-1 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>

                  <svg className={`w-4 h-4 text-gray-500 transition-transform ${isExpanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>

                {/* Expanded detail */}
                {isExpanded && detail && (
                  <div className="border-t border-gray-800 p-4 animate-fade-in">
                    {/* Feedback summary */}
                    {detail.feedback && (
                      <div className="mb-4 bg-gray-800/50 rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`px-3 py-1 rounded-lg text-lg font-bold border ${scoreColors[detail.feedback.score] || ""}`}>
                            {detail.feedback.score}
                          </div>
                          <p className="text-sm text-gray-400">{detail.feedback.score_reason}</p>
                        </div>
                        <p className="text-sm text-gray-300">{detail.feedback.overall_comment}</p>

                        {detail.feedback.ng_words_detected?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {detail.feedback.ng_words_detected.map((w, i) => (
                              <span key={i} className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 rounded text-xs text-red-400">
                                {w}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Conversation */}
                    <h3 className="text-sm font-medium text-gray-400 mb-3">会話内容</h3>
                    <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin">
                      {detail.messages.map((msg, i) => (
                        <div key={i} className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                          <span className="text-lg flex-shrink-0">
                            {msg.role === "user" ? "👤" : (session.mode === "normal" ? "😊" : session.mode === "strict" ? "🤔" : session.mode === "demon" ? "👹" : "🔍")}
                          </span>
                          <div className={`
                            max-w-[80%] rounded-xl px-3 py-2 text-sm
                            ${msg.role === "user"
                              ? "bg-cyan-600/20 text-cyan-100"
                              : "bg-gray-800 text-gray-300"
                            }
                          `}>
                            {msg.content}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
