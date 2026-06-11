/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Printer, 
  Trash2, 
  Search, 
  Calendar, 
  CheckSquare, 
  Square, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  Eye, 
  FileDown, 
  Sliders,
  HelpCircle
} from "lucide-react";
import { WrongQuestion } from "../types";
import SubjectBadge from "./SubjectBadge";

interface ErrorBookProps {
  questions: WrongQuestion[];
  onDeleteQuestion: (id: string) => void;
  onTriggerPrint: (selectedIds: string[], printOptions: PrintConfig) => void;
}

export interface PrintConfig {
  sheetTitle: string;
  showStudentMeta: boolean;
  layoutMode: "test" | "review"; // test: questions first, then answer key page. review: answers follow questions immediately
  includeOriginals: boolean;
  fontSize: "sm" | "base" | "lg";
}

export default function ErrorBook({ questions, onDeleteQuestion, onTriggerPrint }: ErrorBookProps) {
  // Filtering states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("全部");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("全部");

  // Selection state for batch printing
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Accordion details toggle states
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Print Setup form state
  const [showPrintSetup, setShowPrintSetup] = useState(false);
  const [printConfig, setPrintConfig] = useState<PrintConfig>({
    sheetTitle: "期末复习智能化错题巩固练习卷",
    showStudentMeta: true,
    layoutMode: "test",
    includeOriginals: true,
    fontSize: "base"
  });

  // Filter lists
  const availableSubjects = ["全部", ...Array.from(new Set(questions.map(q => q.subject)))];
  const availableDifficulties = ["全部", "简单", "中等", "困难"];

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = 
      q.originalText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.knowledgePoint.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (q.title && q.title.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesSubject = selectedSubject === "全部" || q.subject === selectedSubject;
    const matchesDifficulty = selectedDifficulty === "全部" || q.difficulty === selectedDifficulty;

    return matchesSearch && matchesSubject && matchesDifficulty;
  });

  // Batch selections
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredQuestions.map(q => q.id);
    const allSelected = visibleIds.every(id => selectedIds.includes(id));

    if (allSelected) {
      // Unselect only the visible ones
      setSelectedIds(prev => prev.filter(id => !visibleIds.includes(id)));
    } else {
      // Select all visible ones
      setSelectedIds(prev => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const getSelectAllState = () => {
    if (filteredQuestions.length === 0) return false;
    const visibleIds = filteredQuestions.map(q => q.id);
    const allSelected = visibleIds.every(id => selectedIds.includes(id));
    const someSelected = visibleIds.some(id => selectedIds.includes(id));
    
    return {
      all: allSelected,
      some: someSelected && !allSelected
    };
  };

  const selectState = getSelectAllState();

  const handlePrintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      alert("请至少勾选一道错题记录以供排版打印！");
      return;
    }
    onTriggerPrint(selectedIds, printConfig);
    setShowPrintSetup(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn text-sans">
      
      {/* Search Filter Header panel */}
      <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-500" />
          错题库智能筛选与批量管理
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          
          {/* Searching input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="搜索原题目、核心考点或关键词内容..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs md:text-sm pl-9 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Subject Filter tab */}
          <div className="md:col-span-3">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full text-xs md:text-sm p-2.5 bg-slate-50 border border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="全部">🔍 所有学科分类</option>
              {availableSubjects.filter(s => s !== "全部").map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter select */}
          <div className="md:col-span-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full text-xs md:text-sm p-2.5 bg-slate-50 border border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="全部">⭐ 全部难度</option>
              {availableDifficulties.filter(d => d !== "全部").map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Setup Trigger */}
          <div className="md:col-span-2 flex items-center justify-end">
            <button
              onClick={() => {
                if (selectedIds.length === 0) {
                  alert("请先在下方错题卡片列表中，打勾选择需要排版打印的内容！");
                  return;
                }
                setShowPrintSetup(true);
              }}
              id="btn-print-setup-trigger"
              className={`w-full py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                selectedIds.length > 0
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Printer className="w-4 h-4" />
              打印所选 ({selectedIds.length})
            </button>
          </div>
        </div>

        {/* Selected count details info */}
        <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSelectAll}
              id="btn-toggle-select-all"
              className="flex items-center gap-1.5 text-slate-600 hover:text-emerald-600 font-semibold cursor-pointer"
            >
              {filteredQuestions.length > 0 && typeof selectState !== "boolean" && selectState.some ? (
                <span className="w-4 h-4 bg-emerald-100 rounded border border-emerald-300 flex items-center justify-center text-[9px] text-emerald-800 font-bold">-</span>
              ) : filteredQuestions.length > 0 && typeof selectState !== "boolean" && selectState.all ? (
                <CheckSquare className="w-4 h-4 text-emerald-600" />
              ) : (
                <Square className="w-4 h-4 text-slate-300" />
              )}
              {filteredQuestions.length > 0 && typeof selectState !== "boolean" && selectState.all ? "取消全选" : "全选本页试题"}
            </button>
            <span>
              已选择 <strong className="text-emerald-600 font-bold font-mono">{selectedIds.length}</strong> / 共有错题库 {questions.length} 道
            </span>
          </div>

          <div className="flex gap-2 text-[11px]">
            {searchTerm || selectedSubject !== "全部" || selectedDifficulty !== "全部" ? (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedSubject("全部");
                  setSelectedDifficulty("全部");
                }}
                className="text-emerald-600 cursor-pointer hover:underline"
              >
                重置过滤器
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main card database array render list */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-150 p-12 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 bg-slate-50 border border-slate-100 text-gray-300 rounded-full flex items-center justify-center mb-1">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h4 className="font-semibold text-slate-700 text-sm">暂无匹配搜寻的错题记录</h4>
          <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
            您可以通过切换上方的学科条件，或是前往“错题识别”选项拍摄新相册记录，通过AI诊断拓展示真题。
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const isExpanded = expandedId === q.id;
            const isSelected = selectedIds.includes(q.id);
            const dateStr = new Date(q.createdAt).toLocaleDateString("zh-CN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            });

            return (
              <div
                key={q.id}
                className={`bg-white border rounded-2xl shadow-sm transition-all overflow-hidden ${
                  isSelected ? "border-emerald-500 ring-1 ring-emerald-500/20" : "border-slate-150 hover:border-slate-250"
                }`}
              >
                {/* Header title strip summary */}
                <div 
                  className={`px-5 py-4 flex items-center justify-between gap-3 text-sans cursor-pointer select-none ${
                    isExpanded ? "bg-slate-50/40 border-b border-slate-100" : ""
                  }`}
                  onClick={() => setExpandedId(isExpanded ? null : q.id)}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {/* Tick select button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelect(q.id);
                      }}
                      className="text-slate-400 hover:text-emerald-600 shrink-0 cursor-pointer"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-300 hover:border-emerald-400" />
                      )}
                    </button>

                    <SubjectBadge subject={q.subject} size="sm" />

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-slate-800 text-xs md:text-sm truncate max-w-[200px] md:max-w-[350px]">
                          考点：{q.knowledgePoint}
                        </span>
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                          难度: {q.difficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 line-clamp-1 italic max-w-xl">
                        {q.originalText}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 font-sans text-xs">
                    <span className="text-gray-400 text-[10px] hidden md:inline-block flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {dateStr}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedId(isExpanded ? null : q.id);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-600"
                        title="查看/收起真题及拓展"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm("确定要从您的错题本中彻底删除这道错题及 AI 相似题记录吗？此操作无法撤销。")) {
                            onDeleteQuestion(q.id);
                          }
                        }}
                        className="p-1 text-slate-300 hover:text-rose-500 shrink-0 transition-colors"
                        title="彻底删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded details list */}
                {isExpanded && (
                  <div className="p-5 border-t border-slate-50 bg-slate-50/20 space-y-6">
                    
                    {/* Double row detailing original wrong ques and AI stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="bg-white p-4 border border-slate-100 rounded-xl space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          原错题正文
                        </span>
                        <p className="text-xs md:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed font-sans font-medium">
                          {q.originalText}
                        </p>
                        
                        {q.options && q.options.length > 0 && (
                          <div className="grid grid-cols-1 gap-1 pt-1.5 pl-2">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx} className="text-xs text-gray-500 font-sans">
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="bg-white p-4 border border-slate-100 rounded-xl space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          诊断解答信息
                        </span>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-50 p-2.5 rounded-lg">
                            <span className="block text-[10px] text-gray-400">参考标准答案</span>
                            <span className="font-bold text-emerald-600 block mt-0.5">{q.correctAnswer || "暂无标注"}</span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-lg">
                            <span className="block text-[10px] text-gray-400">我的曾错答案</span>
                            <span className="font-bold text-rose-500 block mt-0.5">{q.userAnswer || "未记录"}</span>
                          </div>
                        </div>

                        {q.originalImage && (
                          <div className="pt-2 border-t border-slate-50">
                            <span className="text-[9px] font-bold text-slate-300 block mb-1">图片快照</span>
                            <img
                              src={q.originalImage}
                              alt="Original question snapped tag"
                              className="w-full h-16 object-cover rounded border border-slate-100 hover:h-40 transition-all cursor-zoom-in"
                            />
                          </div>
                        )}
                      </div>

                    </div>

                    {/* AI similar children exercises */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                        AI 智能拓变 “举一反三” 巩固测试题 ({q.similarQuestions?.length || 0})
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {q.similarQuestions?.map((sim, sIdx) => (
                          <div key={sim.id} className="bg-white border border-slate-150 p-4 rounded-xl space-y-3 shadow-inner flex flex-col justify-between">
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">
                                变式题 {sIdx + 1}
                              </span>
                              <p className="text-xs text-slate-800 line-clamp-3 leading-relaxed font-sans font-semibold">
                                {sim.questionText}
                              </p>
                              {sim.options && sim.options.length > 0 && (
                                <p className="text-[10px] text-gray-400 truncate">
                                  {sim.options.join(" | ")}
                                </p>
                              )}
                            </div>

                            <div className="border-t border-slate-50 pt-2 bg-slate-501 flex flex-col gap-1 text-[11px]">
                              <span className="text-[10px] font-bold text-emerald-600">答案：{sim.correctAnswer}</span>
                              <span className="text-gray-400 text-[10px] leading-relaxed line-clamp-2" title={sim.explanation}>
                                {sim.explanation}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SETUP DIALOG OVERLAY: Printing Styles and Preferences */}
      {showPrintSetup && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 text-sans animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Printer className="text-emerald-400 w-5 h-5 animate-pulse" />
                <h3 className="font-bold tracking-tight text-white mb-0 text-sm md:text-base">智能复习巩固试卷排版设置</h3>
              </div>
              <button
                onClick={() => setShowPrintSetup(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePrintSubmit} className="p-6 space-y-4">
              
              {/* Paper Title Parameter */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  试卷/排版大标题 (显示在纸张最顶部)：
                </label>
                <input
                  type="text"
                  required
                  value={printConfig.sheetTitle}
                  onChange={(e) => setPrintConfig({ ...printConfig, sheetTitle: e.target.value })}
                  className="w-full text-xs md:text-sm border border-gray-200 rounded-xl p-2.5 focus:border-emerald-500 focus:outline-none"
                  placeholder="例如：初三数学根的判别式巩固特训"
                />
              </div>

              {/* Layout Mode selection */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  答案与解析排版模式：
                </label>
                <div className="grid grid-cols-2 gap-3 mt-1">
                  
                  <label className={`border rounded-xl p-3 flex flex-col justify-between cursor-pointer text-left transition-all ${
                    printConfig.layoutMode === "test" 
                      ? "border-emerald-500 bg-emerald-50/20 text-emerald-900 text-semibold" 
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-sans">测验卷模式 (推荐)</span>
                      <input
                        type="radio"
                        name="layout_mode"
                        checked={printConfig.layoutMode === "test"}
                        onChange={() => setPrintConfig({ ...printConfig, layoutMode: "test" })}
                        className="text-emerald-600 Accent-emerald-650"
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed font-sans font-normal">
                      题目在最前面排版。所有【参考答案与易错点深度析理】整齐存放在最后一页，供考后批阅校核。
                    </p>
                  </label>

                  <label className={`border rounded-xl p-3 flex flex-col justify-between cursor-pointer text-left transition-all ${
                    printConfig.layoutMode === "review" 
                      ? "border-emerald-500 bg-emerald-50/20 text-emerald-900 text-semibold" 
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-sans">学案背颂模式</span>
                      <input
                        type="radio"
                        name="layout_mode"
                        checked={printConfig.layoutMode === "review"}
                        onChange={() => setPrintConfig({ ...printConfig, layoutMode: "review" })}
                        className="text-emerald-600 Accent-emerald-650"
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed font-sans font-normal">
                      答案、参考解析与易错提示紧紧跟在每一道题目下方，如同精品辅导书一般，合适拿在手里背记。
                    </p>
                  </label>

                </div>
              </div>

              {/* Extra boolean triggers */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-2 gap-4 text-xs">
                
                <label className="flex items-center gap-2 cursor-pointer font-sans text-slate-700 font-medium select-none">
                  <input
                    type="checkbox"
                    checked={printConfig.showStudentMeta}
                    onChange={(e) => setPrintConfig({ ...printConfig, showStudentMeta: e.target.checked })}
                    className="w-4 h-4 rounded Accent-emerald-600 text-emerald-600 cursor-pointer"
                  />
                  <span>包含学生姓名班级栏</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-sans text-slate-700 font-medium select-none">
                  <input
                    type="checkbox"
                    checked={printConfig.includeOriginals}
                    onChange={(e) => setPrintConfig({ ...printConfig, includeOriginals: e.target.checked })}
                    className="w-4 h-4 rounded Accent-emerald-600 text-emerald-600 cursor-pointer"
                  />
                  <span>在巩固题前附对照真题</span>
                </label>

              </div>

              {/* FontSize triggers */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  打印字体大小：
                </label>
                <div className="flex items-center gap-2">
                  {(["sm", "base", "lg"] as const).map((sz) => {
                    const label = sz === "sm" ? "小 (高紧凑)" : sz === "base" ? "中 (标准12pt)" : "大 (14pt护眼)";
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPrintConfig({ ...printConfig, fontSize: sz })}
                        className={`flex-1 py-1.5 text-xs rounded-lg border font-medium cursor-pointer transition-colors ${
                          printConfig.fontSize === sz
                            ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                            : "bg-white text-gray-700 border-gray-200 hover:bg-slate-50"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPrintSetup(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-slate-50 text-gray-600 font-medium text-xs rounded-xl transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.0 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-lg transition-transform cursor-pointer"
                >
                  🚀 生成纸质版打印预览
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
