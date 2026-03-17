"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import ModeSelector from "@/components/ModeSelector";
import FileUpload from "@/components/FileUpload";

const jobTypes = [
  "インフラエンジニア",
  "Webエンジニア",
  "バックエンドエンジニア",
  "フロントエンドエンジニア",
  "フルスタックエンジニア",
  "クラウドエンジニア",
  "SRE",
  "その他",
];

const STORAGE_KEY = "interview-prep-setup";

interface SavedProfile {
  name: string;
  data: FormData;
  savedAt: string;
}

interface FormData {
  resumeText: string;
  cvText: string;
  portfolioText: string;
  companyInfo: string;
  companyUrl: string;
  jobDescription: string;
  jobType: string;
  practiceQuestions: string;
}

export default function SetupPage() {
  const router = useRouter();
  const [mode, setMode] = useState("normal");
  const [resumeText, setResumeText] = useState("");
  const [cvText, setCvText] = useState("");
  const [portfolioText, setPortfolioText] = useState("");
  const [companyInfo, setCompanyInfo] = useState("");
  const [companyUrl, setCompanyUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobType, setJobType] = useState("インフラエンジニア");
  const [practiceQuestions, setPracticeQuestions] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  // Save/Load profiles
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [profileName, setProfileName] = useState("");
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");

  // Load profiles list on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProfiles(parsed);
      } catch { /* ignore */ }
    }
  }, []);

  // Auto-load last used profile
  useEffect(() => {
    const lastProfile = localStorage.getItem(STORAGE_KEY + "-last");
    if (lastProfile) {
      try {
        const data: FormData = JSON.parse(lastProfile);
        applyFormData(data);
      } catch { /* ignore */ }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getFormData = useCallback((): FormData => ({
    resumeText, cvText, portfolioText, companyInfo, companyUrl, jobDescription, jobType, practiceQuestions,
  }), [resumeText, cvText, portfolioText, companyInfo, companyUrl, jobDescription, jobType, practiceQuestions]);

  const applyFormData = (data: FormData) => {
    setResumeText(data.resumeText || "");
    setCvText(data.cvText || "");
    setPortfolioText(data.portfolioText || "");
    setCompanyInfo(data.companyInfo || "");
    setCompanyUrl(data.companyUrl || "");
    setJobDescription(data.jobDescription || "");
    setJobType(data.jobType || "インフラエンジニア");
    setPracticeQuestions(data.practiceQuestions || "");
  };

  // Auto-save current form to "last used"
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY + "-last", JSON.stringify(getFormData()));
    }, 1000);
    return () => clearTimeout(timer);
  }, [getFormData]);

  const saveProfile = () => {
    const name = profileName.trim() || `プロファイル ${profiles.length + 1}`;
    const newProfile: SavedProfile = {
      name,
      data: getFormData(),
      savedAt: new Date().toISOString(),
    };
    const existingIdx = profiles.findIndex((p) => p.name === name);
    let updated: SavedProfile[];
    if (existingIdx >= 0) {
      updated = [...profiles];
      updated[existingIdx] = newProfile;
    } else {
      updated = [...profiles, newProfile];
    }
    setProfiles(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setProfileName("");
    setShowSaveMenu(false);
    setSaveNotice(`「${name}」を保存しました`);
    setTimeout(() => setSaveNotice(""), 3000);
  };

  const loadProfile = (profile: SavedProfile) => {
    applyFormData(profile.data);
    setSaveNotice(`「${profile.name}」を読み込みました`);
    setTimeout(() => setSaveNotice(""), 3000);
  };

  const deleteProfile = (name: string) => {
    const updated = profiles.filter((p) => p.name !== name);
    setProfiles(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleScrape = async () => {
    if (!companyUrl) return;
    setIsScraping(true);
    try {
      const res = await fetch("/api/company/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: companyUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setCompanyInfo(data.formatted);
      } else {
        alert(`スクレイピングエラー: ${data.error}`);
      }
    } catch {
      alert("スクレイピングに失敗しました");
    } finally {
      setIsScraping(false);
    }
  };

  const handleStart = async () => {
    setIsStarting(true);
    try {
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          resume_text: resumeText || null,
          cv_text: cvText || null,
          portfolio_text: portfolioText || null,
          company_info: companyInfo || null,
          job_description: jobDescription || null,
          job_type: jobType,
          practice_questions: practiceQuestions || null,
        }),
      });
      const data = await res.json();
      if (data.session_id) {
        router.push(`/interview?session=${data.session_id}`);
      }
    } catch {
      alert("面接の開始に失敗しました。バックエンドが起動しているか確認してください。");
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold">面接準備</h1>
      </div>
      <p className="text-gray-500 mb-6">面接の設定を行い、模擬面接を開始しましょう</p>

      {/* Save/Load bar */}
      <div className="mb-8 bg-gray-900 border border-gray-800 rounded-xl p-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            <span className="text-sm font-medium text-gray-300">プロファイル保存</span>
            <span className="text-xs text-gray-600">（入力内容を保存して次回から自動入力）</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSaveMenu(!showSaveMenu)}
              className="px-4 py-1.5 bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 rounded-lg text-sm hover:bg-cyan-600/30 transition-colors"
            >
              保存
            </button>
          </div>
        </div>

        {/* Save input */}
        {showSaveMenu && (
          <div className="mt-3 flex gap-2 animate-fade-in">
            <input
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              placeholder="プロファイル名（例: A社用、デフォルト設定）"
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:border-cyan-500 focus:outline-none"
              onKeyDown={(e) => { if (e.key === "Enter") saveProfile(); }}
            />
            <button
              onClick={saveProfile}
              className="px-4 py-2 bg-cyan-600 text-white rounded-lg text-sm hover:bg-cyan-500 transition-colors"
            >
              保存する
            </button>
          </div>
        )}

        {/* Saved profiles list */}
        {profiles.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {profiles.map((p) => (
              <div key={p.name} className="flex items-center gap-1 bg-gray-800 border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => loadProfile(p)}
                  className="px-3 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                >
                  {p.name}
                </button>
                <button
                  onClick={() => deleteProfile(p.name)}
                  className="px-2 py-1.5 text-gray-600 hover:text-red-400 hover:bg-gray-700 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Notice */}
        {saveNotice && (
          <p className="mt-2 text-sm text-cyan-400 animate-fade-in">{saveNotice}</p>
        )}
      </div>

      {/* Section 1: Mode */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-bold">1</span>
          面接官モードを選択
        </h2>
        <ModeSelector selected={mode} onChange={setMode} />
      </section>

      {/* Section 2: Documents */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-bold">2</span>
          書類をアップロード（任意）
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <FileUpload label="職務経歴書" type="resume" text={resumeText} onTextChange={setResumeText} />
          <FileUpload label="履歴書" type="cv" text={cvText} onTextChange={setCvText} />
        </div>
      </section>

      {/* Section 3: Portfolio */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-bold">3</span>
          ポートフォリオ（任意）
        </h2>
        <p className="text-gray-500 text-sm mb-3">
          制作したアプリやサービスの内容を記載してください。使用技術、機能、工夫した点など。
        </p>
        <textarea
          value={portfolioText}
          onChange={(e) => setPortfolioText(e.target.value)}
          placeholder={"例:\n■ 面接対策アプリ「面接マスター」\n- 使用技術: Next.js, FastAPI, Gemini API\n- 機能: AI面接官との模擬面接、音声入力、フィードバック\n- 工夫した点: 4つの面接官モード、SSEストリーミング\n- URL: https://..."}
          className="w-full h-48 bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm text-gray-300 placeholder-gray-600 focus:border-cyan-500 focus:outline-none resize-none"
        />
      </section>

      {/* Section 4: Company */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-bold">4</span>
          志望企業の情報（任意）
        </h2>
        <div className="flex gap-2 mb-3">
          <input
            type="url"
            value={companyUrl}
            onChange={(e) => setCompanyUrl(e.target.value)}
            placeholder="企業のURLを入力..."
            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:border-cyan-500 focus:outline-none"
          />
          <button
            onClick={handleScrape}
            disabled={!companyUrl || isScraping}
            className="px-5 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 hover:bg-gray-700 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isScraping ? "取得中..." : "スクレイピング"}
          </button>
        </div>
        <textarea
          value={companyInfo}
          onChange={(e) => setCompanyInfo(e.target.value)}
          placeholder="企業の情報を貼り付け（事業内容、募集要項、企業理念など）..."
          className="w-full h-40 bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm text-gray-300 placeholder-gray-600 focus:border-cyan-500 focus:outline-none resize-none"
        />
      </section>

      {/* Section 5: Job Description */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-bold">5</span>
          求人詳細（任意）
        </h2>
        <p className="text-gray-500 text-sm mb-3">
          求人票の内容を貼り付けてください。必須スキル、歓迎スキル、業務内容などがあるとより実践的な質問が生成されます。
        </p>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder={"例:\n【必須スキル】\n- HTML/CSS/JavaScriptの基礎知識\n- チーム開発経験（学習含む）\n\n【歓迎スキル】\n- React/Vue.js等のフレームワーク経験\n\n【業務内容】\n- Webアプリケーションの開発・保守"}
          className="w-full h-40 bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm text-gray-300 placeholder-gray-600 focus:border-cyan-500 focus:outline-none resize-none"
        />
      </section>

      {/* Section 6: Practice Questions */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-bold">6</span>
          練習したい質問（任意）
        </h2>
        <p className="text-gray-500 text-sm mb-3">
          面接で聞かれそうな質問や、苦手な質問を入力してください。面接官がこれらの質問を優先的に聞いてきます。
        </p>
        <textarea
          value={practiceQuestions}
          onChange={(e) => setPracticeQuestions(e.target.value)}
          placeholder={"例:\n- なぜエンジニアになりたいのですか？\n- 前職を辞めた理由は？\n- チームで意見が対立した時どうしますか？\n- 5年後のキャリアプランを教えてください\n- あなたの弱みは何ですか？\n- なぜ弊社を選んだのですか？\n- ポートフォリオで一番苦労した点は？"}
          className="w-full h-40 bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm text-gray-300 placeholder-gray-600 focus:border-cyan-500 focus:outline-none resize-none"
        />
      </section>

      {/* Section 7: Job type */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-bold">7</span>
          志望職種
        </h2>
        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="w-full md:w-80 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm text-gray-300 focus:border-cyan-500 focus:outline-none"
        >
          {jobTypes.map((jt) => (
            <option key={jt} value={jt}>{jt}</option>
          ))}
        </select>
      </section>

      {/* Start button */}
      <div className="text-center">
        <button
          onClick={handleStart}
          disabled={isStarting}
          className="px-12 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/25 text-lg disabled:opacity-50"
        >
          {isStarting ? (
            <span className="flex items-center gap-3">
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              面接官を準備中...
            </span>
          ) : (
            "模擬面接を開始する"
          )}
        </button>
        <p className="text-xs text-gray-600 mt-3">
          入力内容は自動保存されます（次回アクセス時に復元）
        </p>
      </div>
    </div>
  );
}
