"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ChatMessage from "@/components/ChatMessage";
import VoiceInput from "@/components/VoiceInput";
import Timer from "@/components/Timer";
import FeedbackModal from "@/components/FeedbackModal";
import { useVoiceInput } from "@/hooks/useVoiceInput";

interface Message {
  role: "user" | "interviewer";
  content: string;
  timestamp: string;
}

interface Feedback {
  score: string;
  score_reason: string;
  good_points: string[];
  improvement_points: string[];
  ng_words_detected: string[];
  ng_words_advice: string;
  detailed_advice: {
    category: string;
    current: string;
    improved: string;
    tip: string;
  }[];
  overall_comment: string;
}

const modeLabels: Record<string, { label: string; color: string }> = {
  normal: { label: "普通", color: "text-green-400" },
  strict: { label: "やや厳しい", color: "text-amber-400" },
  demon: { label: "鬼", color: "text-red-400" },
  personal: { label: "パーソナル深掘り", color: "text-purple-400" },
};

function InterviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session");

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState("normal");
  const [startTime] = useState(Date.now());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { isListening, transcript, startListening, stopListening, resetTranscript } = useVoiceInput();

  // Load session
  useEffect(() => {
    if (!sessionId) {
      router.push("/setup");
      return;
    }
    fetch(`/api/history/${sessionId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          router.push("/setup");
          return;
        }
        setMessages(data.messages || []);
        setMode(data.mode || "normal");
      })
      .catch(() => router.push("/setup"));
  }, [sessionId, router]);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Voice transcript → input
  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading || !sessionId) return;

    setInput("");
    resetTranscript();
    if (isListening) stopListening();

    const userMsg: Message = { role: "user", content: text, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    // Auto-resize textarea back
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    try {
      const res = await fetch("/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, message: text, history: [] }),
      });

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let aiContent = "";
      let buffer = "";

      setMessages((prev) => [
        ...prev,
        { role: "interviewer", content: "", timestamp: new Date().toISOString() },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                aiContent += data.content;
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = { ...updated[updated.length - 1], content: aiContent };
                  return updated;
                });
              }
            } catch {
              // skip parse errors
            }
          }
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnd = async () => {
    if (!sessionId) return;
    setShowEndConfirm(false);
    setIsFeedbackLoading(true);

    await fetch("/api/interview/end", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    });

    const res = await fetch("/api/interview/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, messages, mode }),
    });
    const data = await res.json();
    setFeedback(data);
    setIsFeedbackLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Enterのみでは送信しない（改行のみ）
    // Ctrl+Enter or Cmd+Enter で送信
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  const modeInfo = modeLabels[mode] || modeLabels.normal;

  return (
    <div className="flex flex-col h-screen bg-[#030712]">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900/95 backdrop-blur border-b border-gray-800">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-sm font-semibold text-white">模擬面接</h1>
            <span className={`text-xs ${modeInfo.color}`}>{modeInfo.label}モード</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Timer startTime={startTime} />
          <button
            onClick={() => setShowEndConfirm(true)}
            className="px-4 py-1.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm hover:bg-red-500/20 transition-colors"
          >
            面接を終了
          </button>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6 space-y-4">
        {messages.map((msg, i) => (
          <ChatMessage key={i} role={msg.role} content={msg.content} mode={mode} />
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-gray-800 bg-gray-900/50 backdrop-blur p-4">
        <div className="max-w-3xl mx-auto flex items-end gap-2">
          <VoiceInput
            isListening={isListening}
            onToggle={isListening ? stopListening : startListening}
          />

          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleTextareaInput}
              onKeyDown={handleKeyDown}
              placeholder="回答を入力... (Ctrl+Enterで送信)"
              rows={1}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-cyan-500 focus:outline-none resize-none"
              disabled={isLoading}
            />
          </div>

          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="p-3 bg-cyan-600 text-white rounded-xl hover:bg-cyan-500 disabled:opacity-30 disabled:hover:bg-cyan-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19V5m0 0l-7 7m7-7l7 7" />
            </svg>
          </button>
        </div>

        {isListening && (
          <p className="text-center text-xs text-red-400 mt-2 animate-pulse">
            🎤 音声入力中...話し終わったらマイクボタンを押してください
          </p>
        )}
      </div>

      {/* End confirmation */}
      {showEndConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm w-full mx-4 animate-slide-up">
            <h3 className="text-lg font-semibold mb-2">面接を終了しますか？</h3>
            <p className="text-gray-400 text-sm mb-6">
              終了するとAIがあなたの回答を分析し、詳細なフィードバックを生成します。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEndConfirm(false)}
                className="flex-1 py-2.5 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition-colors"
              >
                続ける
              </button>
              <button
                onClick={handleEnd}
                className="flex-1 py-2.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/30 transition-colors"
              >
                終了してフィードバック
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback loading */}
      {isFeedbackLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 text-center animate-slide-up">
            <svg className="w-12 h-12 animate-spin text-cyan-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-gray-300 font-medium">フィードバックを生成中...</p>
            <p className="text-gray-500 text-sm mt-1">AIがあなたの回答を分析しています</p>
          </div>
        </div>
      )}

      {/* Feedback modal */}
      {feedback && (
        <FeedbackModal feedback={feedback} onClose={() => { setFeedback(null); router.push("/history"); }} />
      )}
    </div>
  );
}

export default function InterviewPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen bg-[#030712]">
        <div className="text-gray-400">読み込み中...</div>
      </div>
    }>
      <InterviewContent />
    </Suspense>
  );
}
