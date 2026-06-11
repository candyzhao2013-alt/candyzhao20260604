/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { X, Printer, Info, HelpCircle } from "lucide-react";
import { WrongQuestion } from "../types";
import { PrintConfig } from "./ErrorBook";

interface PrintSheetProps {
  selectedQuestions: WrongQuestion[];
  config: PrintConfig;
  onClose: () => void;
}

export default function PrintSheet({ selectedQuestions, config, onClose }: PrintSheetProps) {
  // Trigger automatic system print dialog helper
  const handlePrint = () => {
    window.print();
  };

  // Adjust document title so browser uses the configured title as the saved PDF filename!
  useEffect(() => {
    const originalTitle = document.title;
    document.title = config.sheetTitle || "智能错题巩固练习卷";
    return () => {
      document.title = originalTitle;
    };
  }, [config.sheetTitle]);

  // Map font sizing multiplier
  const getFontSizeClass = () => {
    switch (config.fontSize) {
      case "sm":
        return "text-xs";
      case "lg":
        return "text-base";
      case "base":
      default:
        return "text-sm";
    }
  };

  const fontSizeClass = getFontSizeClass();

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex flex-col items-center overflow-y-auto p-4 md:p-8 text-sans print:p-0 print:bg-white print:backdrop-blur-none">
      
      {/* Top Floating Utility Control Bar - Invisible in print */}
      <div className="w-full max-w-4xl bg-slate-900/90 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between border-b border-white/10 shrink-0 shadow-lg print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500/15 text-emerald-400 rounded-full flex items-center justify-center border border-emerald-400/20">
            <Printer className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white mb-0 md:text-base">智能 A4 打印预览与排版</h3>
            <p className="text-[10px] text-gray-400">已智能适配纸张断页。请使用快捷键或点击【立即打印】并在设置中选择【另存为 PDF】。</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            id="btn-trigger-print-now"
            className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-xs md:text-sm rounded-xl transition-all cursor-pointer shadow-md hover:shadow-lg flex items-center gap-2 active:scale-95"
          >
            <Printer className="w-4 h-4" />
            立即打印 / 存为 PDF
          </button>
          
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors cursor-pointer text-gray-400 hover:text-white"
            title="退出预览"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main realistic simulated A4 page wrapper */}
      <div className="w-full max-w-4xl bg-stone-100 flex-1 p-4 md:p-8 flex justify-center print:p-0 print:bg-white print:w-full print:max-w-none print:block">
        
        {/* Core Printable Sheet content */}
        <div 
          id="print-sheet-content"
          className={`print-area-wrapper w-full max-w-[800px] bg-white text-black p-8 md:p-14 shadow-2xl relative border border-slate-300 print:shadow-none print:border-none print:p-0 print:max-w-none print:w-full ${fontSizeClass}`}
        >
          {/* Dynamic Print CSS override rules */}
          <style>{`
            @media print {
              body {
                background-color: white !important;
                color: black !important;
                font-family: system-ui, -apple-system, sans-serif !important;
              }
              /* Hide ALL website elements except the print area wrapper */
              #root > div:not(.print-area-wrapper),
              header, footer, nav, button, .print\\:hidden, #btn-trigger-print-now, #btn-print-setup-trigger {
                display: none !important;
                height: 0 !important;
                overflow: hidden !important;
                visibility: hidden !important;
              }
              .print-area-wrapper {
                visibility: visible !important;
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
                border: none !important;
                box-shadow: none !important;
                background: white !important;
              }
              /* Clean page breaks */
              .page-break-avoid {
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
              .page-break-always {
                page-break-before: always !important;
                break-before: always !important;
              }
              /* Standard A4 constraints */
              @page {
                size: A4 portrait;
                margin: 2cm;
              }
            }
          `}</style>

          {/* Test Paper Outer Frame Border */}
          <div className="border-[3px] border-double border-slate-900 p-6 md:p-8 space-y-6 print:border-slate-800 print:p-4">
            
            {/* Header Document Title */}
            <div className="text-center space-y-2 border-b-2 border-slate-900 pb-4 print:border-slate-800">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 font-sans">
                {config.sheetTitle || "智能错题提优巩固练习"}
              </h1>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                INTELLIGENT WEAKNESS STRENGTHENING WORKSHEET
              </p>
            </div>

            {/* Student Metadata identity blanks */}
            {config.showStudentMeta && (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-semibold text-slate-700 py-1.5 bg-slate-50 border border-slate-200/60 rounded-lg print:bg-white print:border-slate-300">
                <span className="tracking-widest">班等：________________________</span>
                <span className="tracking-widest">姓名：________________________</span>
                <span className="tracking-widest">学号：________________________</span>
                <span className="tracking-widest">分数：___________ / 100</span>
              </div>
            )}

            {/* Introduction info */}
            <div className="text-xs text-slate-500 bg-amber-50/20 p-3 rounded-lg border border-dashed border-amber-300/30 flex items-start gap-2 print:bg-white print:border-slate-300">
              <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 print:hidden" />
              <p className="leading-relaxed">
                <strong>编者寄语</strong>：本提优练习卷中的题目是根据学生日常犯下的错题提炼出核心大纲知识点。由 AI 智能进行多维举一反三变式改编而成，梯度合理。
                {config.layoutMode === "test" 
                  ? "本卷为【测验卷形式】，答案与易错点诊断剖析附在试卷末尾纸张，建议学生独立完成作答后再行对照。" 
                  : "本卷为【学案导学模式】，题目后紧跟解析与易错避坑思路，方便随堂理解与记忆。"}
              </p>
            </div>

            {/* MODE 1: TEST MODE (Questions First, Answers Last Page) */}
            {config.layoutMode === "test" && (
              <div className="space-y-8 pt-4">
                
                {/* PART 1: QUESTIONS */}
                <div className="space-y-6">
                  <h2 className="text-sm md:text-base font-bold bg-slate-900 text-white inline-block px-3 py-1 rounded print:bg-slate-800">
                    第一部分：强化拓展相似题演练板块
                  </h2>

                  {selectedQuestions.map((q, qIdx) => (
                    <div key={q.id} className="space-y-6 page-break-avoid border-b border-dashed border-slate-200 pb-5 last:border-0 last:pb-0">
                      
                      {/* Original Question Reference if enabled */}
                      {config.includeOriginals && (
                        <div className="bg-slate-50 p-3 rounded border border-slate-200 text-xs text-slate-600 font-sans print:bg-white">
                          <span className="font-bold text-slate-800">【对照原题】</span>
                          <span>(科目: {q.subject} | 考点: {q.knowledgePoint})</span>
                          <p className="mt-1 font-medium italic whitespace-pre-wrap">{q.originalText}</p>
                          {q.options && q.options.length > 0 && (
                            <p className="mt-1 text-[11px] text-gray-400">原题选项：{q.options.join(" | ")}</p>
                          )}
                        </div>
                      )}

                      {/* Heading concept label */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                          知识点：{q.knowledgePoint}
                        </span>
                        <span className="text-[10px] text-slate-400"> (共计 3 道举一反三子题)</span>
                      </div>

                      {/* Displaying similar variations */}
                      <div className="space-y-8 pl-2">
                        {q.similarQuestions.map((sim, sIdx) => (
                          <div key={sim.id} className="space-y-3 page-break-avoid">
                            <div className="font-medium text-slate-900 leading-relaxed font-sans whitespace-pre-wrap flex items-start gap-2.5">
                              <span className="font-bold shrink-0 text-slate-800">{qIdx + 1}.{sIdx + 1}</span>
                              <span>{sim.questionText}</span>
                            </div>

                            {/* Render Options if choice question */}
                            {sim.options && sim.options.length > 0 && (
                              <div className="grid grid-cols-2 gap-4 pl-6 text-xs text-slate-700 font-sans">
                                {sim.options.map((opt, oIdx) => (
                                  <div key={oIdx} className="py-0.5">
                                    {opt}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Blank spaces simulating student solving paper space (highly professional UX) */}
                            <div className="h-20 w-full border-b border-dotted border-gray-300 mt-2 flex items-end justify-end text-[10px] text-slate-300 select-none pb-1 font-mono">
                              草稿/解答步骤书写区 .......................................................................................................................... ✍
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  ))}
                </div>

                {/* PART 2: ANSWERS & EXPLANATIONS - FORCED ON A NEW PAGE */}
                <div className="page-break-always pt-8 space-y-6">
                  <div className="text-center border-b-2 border-slate-900 pb-4">
                    <h2 className="text-base md:text-lg font-bold text-slate-900">
                      第二部分：标准参考答案、避坑分析及核心易错剖析
                    </h2>
                    <p className="text-[10px] text-slate-400 mt-1">（供教师/家长辅导或考后对照使用）</p>
                  </div>

                  <div className="space-y-6">
                    {selectedQuestions.map((q, qIdx) => (
                      <div key={q.id} className="space-y-4 page-break-avoid border-b border-dashed border-slate-200 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
                            大题 {qIdx + 1}
                          </span>
                          <span className="font-bold text-xs text-slate-800">【知识点: {q.knowledgePoint}】</span>
                        </div>

                        {q.similarQuestions.map((sim, sIdx) => (
                          <div key={sim.id} className="pl-4 space-y-1 bg-slate-50 p-3 rounded border border-slate-100 print:bg-white text-xs leading-relaxed">
                            <h4 className="font-bold text-slate-800">
                              题目 {qIdx + 1}.{sIdx + 1} 参考答案
                            </h4>
                            <p className="text-emerald-700 font-bold text-sm bg-emerald-50 py-1 px-2 rounded inline-block">
                              答案：{sim.correctAnswer}
                            </p>
                            
                            <div className="mt-1.5 space-y-1">
                              <strong className="text-slate-800 block text-[11px] underline">解析与易错点：</strong>
                              <p className="text-gray-600 font-sans whitespace-pre-wrap pl-1 leading-relaxed">
                                {sim.explanation}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                </div>

              </div>
            )}

            {/* MODE 2: REVIEW MODE (Answer flows directly under question) */}
            {config.layoutMode === "review" && (
              <div className="space-y-6 pt-4">
                <h2 className="text-sm md:text-base font-bold bg-slate-900 text-white inline-block px-3 py-1 rounded print:bg-slate-800">
                  一比一多轮提优巩固学案
                </h2>

                {selectedQuestions.map((q, qIdx) => (
                  <div key={q.id} className="space-y-6 page-break-avoid border-b-2 border-slate-100 pb-6 last:border-0 last:pb-0">
                    
                    {/* Knowledge header */}
                    <div className="bg-slate-100 px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-850">
                        考点特训 {qIdx + 1}：{q.knowledgePoint}
                      </span>
                      <span className="text-[10px] text-gray-500 font-medium">设计难度：{q.difficulty}</span>
                    </div>

                    {/* Original Wrong Question reference */}
                    {config.includeOriginals && (
                      <div className="bg-slate-50 p-3.5 rounded border border-slate-200 text-xs text-slate-600 font-sans">
                        <strong className="text-slate-800">【对照原错真题】</strong>
                        <p className="mt-1 text-slate-700 italic font-medium whitespace-pre-wrap leading-relaxed">{q.originalText}</p>
                        <div className="mt-2 flex gap-4 text-[11px] text-slate-500">
                          <span>我的曾错原答案：<strong className="text-rose-500">{q.userAnswer || "未填"}</strong></span>
                          <span>正确标准解答：<strong className="text-emerald-600">{q.correctAnswer || "未知"}</strong></span>
                        </div>
                      </div>
                    )}

                    {/* Similars stack with analytical blocks immediately */}
                    <div className="space-y-6 pl-2">
                      {q.similarQuestions.map((sim, sIdx) => (
                        <div key={sim.id} className="space-y-3 bg-white p-4 border border-slate-200 rounded-xl">
                          <p className="font-semibold text-slate-900 leading-relaxed font-sans whitespace-pre-wrap">
                            <span className="bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded text-[10px] mr-1.5 font-bold">变式 {sIdx + 1}</span>
                            {sim.questionText}
                          </p>

                          {sim.options && sim.options.length > 0 && (
                            <div className="grid grid-cols-2 gap-2 pl-4 text-xs font-sans text-slate-600">
                              {sim.options.map((opt, oIdx) => (
                                <div key={oIdx}>{opt}</div>
                              ))}
                            </div>
                          )}

                          {/* Reference keys and guides right below */}
                          <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-emerald-800">参考正确标答：</span>
                              <span className="font-extrabold text-emerald-600 text-sm bg-emerald-50 px-2 py-0.5 rounded">{sim.correctAnswer}</span>
                            </div>
                            
                            <div className="bg-stone-50 p-3 rounded-lg border border-slate-200/60 leading-relaxed">
                              <strong className="text-slate-800 block text-[11px] mb-1">【命题思路与易错点指导】</strong>
                              <p className="text-gray-600 font-sans whitespace-pre-wrap leading-relaxed">
                                {sim.explanation}
                              </p>
                            </div>
                          </div>

                        </div>
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            )}

            {/* Print Footer template page number placeholders */}
            <div className="border-t border-slate-900 pt-3 text-center text-[10px] text-slate-400 font-mono tracking-widest flex items-center justify-between">
              <span>系统生成时间: {new Date().toLocaleDateString("zh-CN")}</span>
              <span>“举一反三”智能巩固错题练习 - 第 1 页 / 共 2 页</span>
              <span>爱学习·勤于反思·精于练习</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
