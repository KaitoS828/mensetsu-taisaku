"use client";

interface ChatMessageProps {
  role: "user" | "interviewer";
  content: string;
  mode: string;
}

const avatars: Record<string, { emoji: string; name: string }> = {
  normal: { emoji: "😊", name: "田中部長" },
  strict: { emoji: "🤔", name: "佐藤マネージャー" },
  demon: { emoji: "👹", name: "鬼塚取締役" },
  personal: { emoji: "🔍", name: "山本人事部長" },
};

export default function ChatMessage({ role, content, mode }: ChatMessageProps) {
  const isInterviewer = role === "interviewer";
  const avatar = avatars[mode] || avatars.normal;

  return (
    <div className={`flex gap-3 animate-fade-in ${isInterviewer ? "" : "flex-row-reverse"}`}>
      {/* Avatar */}
      <div className={`
        flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-lg
        ${isInterviewer ? "bg-gray-800" : "bg-cyan-500/20"}
      `}>
        {isInterviewer ? avatar.emoji : "👤"}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] ${isInterviewer ? "" : "text-right"}`}>
        <p className="text-xs text-gray-500 mb-1 px-1">
          {isInterviewer ? avatar.name : "あなた"}
        </p>
        <div className={`
          rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap
          ${isInterviewer
            ? "bg-gray-800 text-gray-200 rounded-tl-md"
            : "bg-cyan-600/20 text-cyan-50 border border-cyan-500/20 rounded-tr-md"
          }
        `}>
          {content || (
            <span className="inline-flex gap-1">
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
