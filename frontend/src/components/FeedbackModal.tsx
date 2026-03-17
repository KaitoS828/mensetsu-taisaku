"use client";

interface FeedbackData {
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

interface FeedbackModalProps {
  feedback: FeedbackData;
  onClose: () => void;
}

const scoreColors: Record<string, string> = {
  S: "from-yellow-400 to-amber-500",
  A: "from-green-400 to-emerald-500",
  B: "from-cyan-400 to-blue-500",
  C: "from-orange-400 to-amber-500",
  D: "from-red-400 to-red-600",
};

export default function FeedbackModal({ feedback, onClose }: FeedbackModalProps) {
  const gradient = scoreColors[feedback.score] || scoreColors.C;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin animate-slide-up">
        {/* Header with score */}
        <div className="p-8 text-center border-b border-gray-800">
          <p className="text-sm text-gray-400 mb-3">面接結果</p>
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-br ${gradient} mb-4`}>
            <span className="text-5xl font-black text-white">{feedback.score}</span>
          </div>
          <p className="text-gray-300 text-sm mt-2">{feedback.score_reason}</p>
        </div>

        <div className="p-6 space-y-6">
          {/* Overall comment */}
          <div className="bg-gray-800/50 rounded-xl p-4">
            <p className="text-gray-300 text-sm leading-relaxed">{feedback.overall_comment}</p>
          </div>

          {/* Good points */}
          {feedback.good_points.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-green-400 font-semibold mb-3">
                <span>✅</span> 良い点
              </h3>
              <ul className="space-y-2">
                {feedback.good_points.map((p, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-300">
                    <span className="text-green-500 mt-0.5">•</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Improvement points */}
          {feedback.improvement_points.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-amber-400 font-semibold mb-3">
                <span>💡</span> 改善点
              </h3>
              <ul className="space-y-2">
                {feedback.improvement_points.map((p, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-300">
                    <span className="text-amber-500 mt-0.5">•</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* NG Words */}
          {feedback.ng_words_detected.length > 0 && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <h3 className="flex items-center gap-2 text-red-400 font-semibold mb-3">
                <span>⚠️</span> NGワード検出
              </h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {feedback.ng_words_detected.map((w, i) => (
                  <span key={i} className="px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-full text-sm text-red-300">
                    {w}
                  </span>
                ))}
              </div>
              {feedback.ng_words_advice && (
                <p className="text-sm text-red-200/80">{feedback.ng_words_advice}</p>
              )}
            </div>
          )}

          {/* Detailed advice */}
          {feedback.detailed_advice.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-cyan-400 font-semibold mb-3">
                <span>📝</span> 回答改善アドバイス
              </h3>
              <div className="space-y-4">
                {feedback.detailed_advice.map((a, i) => (
                  <div key={i} className="bg-gray-800/50 rounded-xl p-4">
                    <p className="text-cyan-400 font-medium text-sm mb-2">{a.category}</p>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-500">現在の回答: </span>
                        <span className="text-gray-400">{a.current}</span>
                      </div>
                      <div>
                        <span className="text-green-500">改善案: </span>
                        <span className="text-gray-300">{a.improved}</span>
                      </div>
                      <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-2 mt-2">
                        <span className="text-cyan-400 text-xs">💡 {a.tip}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-800 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition-colors font-medium"
          >
            閉じる
          </button>
          <a
            href="/history"
            className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:from-cyan-400 hover:to-blue-500 transition-all font-medium text-center"
          >
            練習履歴を見る
          </a>
        </div>
      </div>
    </div>
  );
}
