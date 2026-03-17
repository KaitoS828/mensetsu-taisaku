"use client";

const modes = [
  {
    id: "normal",
    label: "普通",
    emoji: "😊",
    desc: "穏やかな面接官。基本的な質問から始まり、リラックスした雰囲気で進みます。初めての方におすすめ。",
    color: "border-green-500",
    bg: "bg-green-500/10",
    ring: "ring-green-500/50",
    text: "text-green-400",
  },
  {
    id: "strict",
    label: "やや厳しい",
    emoji: "🤔",
    desc: "深掘りが多めの面接官。曖昧な回答には追加質問。具体性を求められます。中級者向け。",
    color: "border-amber-500",
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/50",
    text: "text-amber-400",
  },
  {
    id: "demon",
    label: "鬼",
    emoji: "👹",
    desc: "圧迫面接。厳しいツッコミ、矛盾を見逃しません。技術的な詳細も突っ込みます。本番前の仕上げに。",
    color: "border-red-500",
    bg: "bg-red-500/10",
    ring: "ring-red-500/50",
    text: "text-red-400",
  },
  {
    id: "personal",
    label: "パーソナル深掘り",
    emoji: "🔍",
    desc: "人柄・価値観・行動特性を深掘り。転職理由・志望動機・自己PRを徹底的に掘り下げ、本音を引き出します。",
    color: "border-purple-500",
    bg: "bg-purple-500/10",
    ring: "ring-purple-500/50",
    text: "text-purple-400",
  },
];

interface ModeSelectorProps {
  selected: string;
  onChange: (mode: string) => void;
}

export default function ModeSelector({ selected, onChange }: ModeSelectorProps) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => onChange(mode.id)}
          className={`
            text-left p-5 rounded-xl border-2 transition-all
            ${selected === mode.id
              ? `${mode.color} ${mode.bg} ring-2 ${mode.ring} scale-[1.02]`
              : "border-gray-700 bg-gray-900 hover:border-gray-600 hover:bg-gray-800/50"
            }
          `}
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">{mode.emoji}</span>
            <span className={`text-lg font-bold ${selected === mode.id ? mode.text : "text-white"}`}>
              {mode.label}
            </span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">{mode.desc}</p>
        </button>
      ))}
    </div>
  );
}
