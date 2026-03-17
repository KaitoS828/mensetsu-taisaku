"use client";

interface VoiceInputProps {
  isListening: boolean;
  onToggle: () => void;
}

export default function VoiceInput({ isListening, onToggle }: VoiceInputProps) {
  return (
    <button
      onClick={onToggle}
      title={isListening ? "音声入力を停止" : "音声入力を開始"}
      className={`
        relative p-3 rounded-xl transition-all
        ${isListening
          ? "bg-red-500/20 text-red-400 border border-red-500/30"
          : "bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 border border-gray-700"
        }
      `}
    >
      {isListening && (
        <span className="absolute inset-0 rounded-xl bg-red-500/20 voice-pulse" />
      )}
      <svg className="w-5 h-5 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
        />
      </svg>
    </button>
  );
}
