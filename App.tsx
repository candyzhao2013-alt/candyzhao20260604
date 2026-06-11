/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Camera, BookOpen, Printer, Sparkles, FolderHeart, Info, ExternalLink } from "lucide-react";
import { WrongQuestion } from "./types";
import QuestionRecognizer from "./components/QuestionRecognizer";
import ErrorBook, { PrintConfig } from "./components/ErrorBook";
import PrintSheet from "./components/PrintSheet";

export default function App() {
  // Navigation tabs: 'recognize' (错题识别) or 'book' (历史错题本)
  const [activeTab, setActiveTab] = useState<"recognize" | "book">("recognize");
  
  // Stored questions from local storage
  const [questions, setQuestions] = useState<WrongQuestion[]>([]);
  
  // Printing states
  const [printSelectedIds, setPrintSelectedIds] = useState<string[]>([]);
  const [printConfig, setPrintConfig] = useState<PrintConfig | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  // Success Notification banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 1. Read history on mounting
  useEffect(() => {
    try {
      const stored = localStorage.getItem("aistudio_wrong_questions");
      if (stored) {
        setQuestions(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Failed to read local wrong question ledger:", err);
    }
  }, []);

  // Sync to local storage
  const syncAndSetQuestions = (updatedList: WrongQuestion[]) => {
    setQuestions(updatedList);
    try {
      localStorage.setItem("aistudio_wrong_questions", JSON.stringify(updatedList));
    } catch (err) {
      console.error("Local storage sync error:", err);
    }
  };

  // 2. Action: Save a full set (Original + 3 Similars)
  const handleSaveToBook = (newRecord: WrongQuestion) => {
    const updated = [newRecord, ...questions];
    syncAndSetQuestions(updated);
    showToast("✓ 成功保存该错题！3 道举一反三变式练习已收录。");
  };

  // 3. Action: Delete single question card
  const handleDeleteQuestion = (id: string) => {
    const updated = questions.filter((q) => q.id !== id);
    syncAndSetQuestions(updated);
    showToast("🗑️ 错题记录已被彻底移除。");
  };

  // 4. Action: Trigger print view
  const handleTriggerPrint = (selectedIds: string[], config: PrintConfig) => {
    setPrintSelectedIds(selectedIds);
    setPrintConfig(config);
    setIsPrinting(true);
  };

  // Floating notifications feedback helper
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 pb-20 md:pb-8 flex flex-col font-sans">
      
      {/* Decorative top tiny status indicator */}
      <div className="bg-slate-900 text-white py-1 px-4 text-center text-[11px] font-medium tracking-wide flex items-center justify-center gap-2 print:hidden">
        <Sparkles className="w-3.0 h-3.0 text-amber-400 shrink-0" />
        <span>推荐在独立主窗口打开以获取完美的相机或 PDF 打印排版功能</span>
        <button 
          onClick={() => window.open(window.location.href, "_blank")}
          className="text-emerald-400 hover:underline inline-flex items-center gap-0.5 text-[10px]"
        >
          打开新窗口 <ExternalLink className="w-2.5 h-2.5" />
        </button>
      </div>

      {/* Primary Desktop Navigation Header - Hidden on prints */}
      <header className="bg-white border-b border-gray-200/85 sticky top-0 z-40 print:hidden shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab("recognize")}>
            <div className="w-10 h-10 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-550/15">
              <Printer className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="font-extrabold text-[#0f172a] text-md md:text-lg tracking-tight block">
                错题反思打印机
              </span>
              <span className="text-[10px] text-emerald-600 font-mono tracking-wider font-semibold block leading-none">
                AI VARIATION BUILDER & PAPER GENERATOR
              </span>
            </div>
          </div>

          {/* Desktop specific buttons (Adapts alongside responsive mobile tabs) */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab("recognize")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
                activeTab === "recognize" 
                  ? "bg-white text-emerald-700 shadow-sm" 
                  : "text-gray-500 hover:text-slate-800"
              }`}
            >
              <Camera className="w-4 h-4" />
              错题拍照识别
            </button>
            <button
              onClick={() => setActiveTab("book")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
                activeTab === "book" 
                  ? "bg-white text-emerald-700 shadow-sm" 
                  : "text-gray-500 hover:text-slate-800"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              历史错题本 ({questions.length})
            </button>
          </nav>

        </div>
      </header>

      {/* Main Container Core Workspace */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8 print:p-0">
        
        {/* Dynamic workspace switching */}
        {activeTab === "recognize" ? (
          <QuestionRecognizer
            onSaveToBook={handleSaveToBook}
            onNavigateToBook={() => setActiveTab("book")}
          />
        ) : (
          <ErrorBook
            questions={questions}
            onDeleteQuestion={handleDeleteQuestion}
            onTriggerPrint={handleTriggerPrint}
          />
        )}

      </main>

      {/* Bottom Floating Navigation for Mobile screens - Hidden on desktop / prints */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-250 py-2.5 px-6 flex items-center justify-around z-40 md:hidden print:hidden shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        
        <button
          onClick={() => setActiveTab("recognize")}
          className={`flex flex-col items-center gap-1 cursor-pointer select-none transition-transform active:scale-95 ${
            activeTab === "recognize" ? "text-emerald-600 font-bold" : "text-gray-400 font-medium"
          }`}
        >
          <Camera className="w-5 h-5" />
          <span className="text-[10px] tracking-wide">错题识别</span>
        </button>

        <button
          onClick={() => setActiveTab("book")}
          className={`flex flex-col items-center gap-1 cursor-pointer select-none transition-transform active:scale-95 ${
            activeTab === "book" ? "text-emerald-600 font-bold" : "text-gray-400 font-medium"
          }`}
        >
          <div className="relative">
            <BookOpen className="w-5 h-5" />
            {questions.length > 0 && (
              <span className="absolute -top-1.5 -right-2.5 bg-emerald-500 text-white font-mono text-[9px] font-bold px-1 py-0.2 rounded-full min-w-4 text-center">
                {questions.length}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wide">错题本</span>
        </button>

      </div>

      {/* Full-Screen simulated A4 Printable view overlay */}
      {isPrinting && printConfig && (
        <PrintSheet
          selectedQuestions={questions.filter((q) => printSelectedIds.includes(q.id))}
          config={printConfig}
          onClose={() => setIsPrinting(false)}
        />
      )}

      {/* Floating Dynamic Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-24 right-4 md:bottom-8 md:right-8 bg-slate-900 text-white text-xs md:text-sm font-medium py-3 px-5 rounded-2xl shadow-2xl border border-white/5 flex items-center gap-2 animate-fadeIn z-50 max-w-sm">
          <FolderHeart className="w-4 h-4 text-emerald-400 animate-bounce shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
