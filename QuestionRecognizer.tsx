/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { 
  Camera, 
  Upload, 
  FileText, 
  Layers, 
  AlertCircle, 
  RotateCw, 
  Sparkles, 
  Save, 
  Trash2, 
  CheckCircle2, 
  BookOpen, 
  ArrowRight,
  RefreshCw,
  Sparkle
} from "lucide-react";
import { WrongQuestion, SimilarQuestion, OCRResult } from "../types";
import { SAMPLE_PRESETS } from "../presets";
import CameraCapture from "./CameraCapture";
import SubjectBadge, { getSubjectColorClasses } from "./SubjectBadge";

interface QuestionRecognizerProps {
  onSaveToBook: (question: WrongQuestion) => void;
  onNavigateToBook: () => void;
}

export default function QuestionRecognizer({ onSaveToBook, onNavigateToBook }: QuestionRecognizerProps) {
  // Input Stage State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Recognition / OCR Stage
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);

  // Custom logging items for scan overlay
  const [scanStep, setScanStep] = useState<string>("初始化识别模组...");

  // Generation Stage
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [generatedSimilars, setGeneratedSimilars] = useState<SimilarQuestion[] | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Triggering simulated steps for a premium scanning experience
  const triggerScanAnimation = (base64: string, onScanDone: (data: OCRResult) => void, finalData: OCRResult) => {
    setIsOcrLoading(true);
    setOcrError(null);
    setSelectedImage(base64);

    const steps = [
      { text: "📷 正在解析图像并提取高对比度文字线...", delay: 600 },
      { text: "🔠 正在通过 OCR 超轻量文字提取引擎转换多语言及符号...", delay: 1300 },
      { text: "🧮 正在校验数学运算公式与排版布局规则...", delay: 2000 },
      { text: "🧠 正在调度大语言模型诊断核心核心考点...", delay: 2700 },
      { text: "📋 格式化错题本核心要素结构中...", delay: 3400 },
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setScanStep(step.text);
      }, step.delay);
    });

    setTimeout(() => {
      setIsOcrLoading(false);
      onScanDone(finalData);
    }, 3900);
  };

  // 1. Process Uploaded Image via File API
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  // 2. Base Drag & Drop Handles
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("请选取有效的错题原始图片格式 (PNG, JPEG, WEBP)");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      await callServerOcr(base64);
    };
    reader.readAsDataURL(file);
  };

  // Real Server OCR Call
  const callServerOcr = async (base64: string) => {
    setSelectedImage(base64);
    setIsOcrLoading(true);
    setOcrError(null);
    setScanStep("🛰️ 正在将图片上传至识别服务器...");

    // Start logs steps
    const timer1 = setTimeout(() => setScanStep("🔍 正在多维度提取题干文字、选项布局..."), 1200);
    const timer2 = setTimeout(() => setScanStep("📐 正在智能计算方程、化学符号或考题类型..."), 2400);
    const timer3 = setTimeout(() => setScanStep("🕵️ 正在定位错题核心考点及匹配相应全国教学大纲..."), 3600);

    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64 })
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "服务器识别图像失败。");
      }

      const ocrData: OCRResult = await res.json();
      setOcrResult(ocrData);
      setGeneratedSimilars(null);
      setIsSaved(false);
    } catch (err: any) {
      console.error(err);
      setOcrError(err.message || "由于通道繁忙或图片尺寸过大，智能错题识别失败，请尝试换一张图片。");
    } finally {
      setIsOcrLoading(false);
    }
  };

  // 3. Preset Quick Testing (No image, simulates / loads premium preset with zero delay)
  const loadPreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    // Generate a sleek placeholder canvas for preset visually
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 250;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Draw simulated paper
      ctx.fillStyle = "#faf9f6";
      ctx.fillRect(0, 0, 400, 250);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(10, 10, 380, 230);
      ctx.font = "bold 13px system-ui";
      ctx.fillStyle = "#1e293b";
      ctx.fillText(`【${preset.subject}】 ${preset.title}`, 20, 40);
      ctx.font = "11px system-ui";
      ctx.fillStyle = "#475569";
      // wrap lines
      const words = preset.ocrText.substring(0, 50) + "...";
      ctx.fillText(words, 20, 80);
      ctx.fillStyle = "#dc2626";
      ctx.fillText("❌ 原答案: " + (preset.userAnswer || "写错的值"), 20, 125);
      ctx.fillStyle = "#16a34a";
      ctx.fillText("✓ 考点: " + preset.knowledgePoint, 20, 160);
    }
    const presetBase64 = canvas.toDataURL("image/jpeg");

    const simOcr: OCRResult = {
      originalText: preset.ocrText,
      options: preset.options || [],
      userAnswer: preset.userAnswer || "",
      correctAnswer: preset.correctAnswer,
      knowledgePoint: preset.knowledgePoint,
      difficulty: preset.difficulty,
      subject: preset.subject
    };

    triggerScanAnimation(presetBase64, (doneData) => {
      setOcrResult(doneData);
      // Preload similar ones as a fast-track, but let users click generate to be interactive!
      setGeneratedSimilars(null); 
      setIsSaved(false);
    }, simOcr);
  };

  // 4. Generate Similar Exercises (举一反三) - Calls /api/generate
  const generateSimilars = async () => {
    if (!ocrResult) return;

    setIsGenerating(true);
    setGenError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalText: ocrResult.originalText,
          options: ocrResult.options,
          knowledgePoint: ocrResult.knowledgePoint,
          subject: ocrResult.subject,
          difficulty: ocrResult.difficulty
        })
      });

      if (!res.ok) {
        throw new Error("模型生成练习题服务遇到波动，请再次点击尝试。");
      }

      const data = await res.json();
      setGeneratedSimilars(data.similarQuestions);
      setIsSaved(false);
    } catch (err: any) {
      console.error(err);
      setGenError(err.message || "无法生成“举一反三”相似题目，请检查网络并重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  // 5. Granular regeneration of a single question
  const regenerateSingleQuestion = async (index: number) => {
    if (!ocrResult || !generatedSimilars) return;

    // Set item in a loading status locally
    const updated = [...generatedSimilars];
    // We can simulate an individual single question replacement from model
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalText: ocrResult.originalText,
          options: ocrResult.options,
          knowledgePoint: ocrResult.knowledgePoint + ` (变式版本#${index + Math.random()})`,
          subject: ocrResult.subject,
          difficulty: ocrResult.difficulty
        })
      });

      if (!res.ok) {
        throw new Error("微调生成失败");
      }

      const data = await res.json();
      if (data.similarQuestions && data.similarQuestions[0]) {
        updated[index] = data.similarQuestions[0];
        setGeneratedSimilars(updated);
      }
    } catch (err: any) {
      alert("单道变式题重组失败，已恢复原题干。(" + err.message + ")");
    }
  };

  // 6. Complete Save Workout to Error Book (localstorage)
  const saveToBook = () => {
    if (!ocrResult || !generatedSimilars) return;

    const newRecord: WrongQuestion = {
      id: "wrong-" + Date.now(),
      title: `${ocrResult.subject}·${ocrResult.knowledgePoint}`,
      originalText: ocrResult.originalText,
      originalImage: selectedImage || undefined,
      options: ocrResult.options,
      userAnswer: ocrResult.userAnswer,
      correctAnswer: ocrResult.correctAnswer,
      knowledgePoint: ocrResult.knowledgePoint,
      difficulty: ocrResult.difficulty,
      subject: ocrResult.subject,
      createdAt: new Date().toISOString(),
      similarQuestions: generatedSimilars
    };

    onSaveToBook(newRecord);
    setIsSaved(true);
  };

  // Render highlighted Pitfall text utilities
  const renderExplanationWithHighlights = (text: string) => {
    if (!text) return null;
    
    // Split key warning marks in Chinese
    // Regex matches common warning indicators in study guides
    const regex = /(【易错点】|【易错点专项提醒】|易错点提示|易错分析|易错点：|错误原因|漏掉了|常见错误|思维陷阱|绝对不能|极易极易漏掉|绝不可为)/g;
    
    const parts = text.split(regex);
    return (
      <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap font-sans">
        {parts.map((part, i) => {
          if (regex.test(part)) {
            return (
              <span key={i} className="inline-block bg-amber-100 text-amber-800 font-semibold px-1 py-0.5 rounded mr-1 animate-pulse border border-amber-200">
                {part}
              </span>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </p>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fadeIn text-sans">
      
      {/* Upper Brand Intro Header */}
      <div className="text-center md:text-left md:flex md:items-center md:justify-between border-b border-gray-100 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
            <Sparkles className="w-6 h-6 text-emerald-500" />
            错题举一反三打印机
          </h1>
          <p className="text-sm text-gray-500 mt-1.5 max-w-xl">
            智能化全科错题集。支持拍照识别，提取知识点极速生成相似梯度变式练习，一键精微排印适合纸张的高品质PDF卷面。
          </p>
        </div>
        <button
          onClick={onNavigateToBook}
          id="btn-nav-book-top"
          className="mt-4 md:mt-0 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          查看我的错题本 (的历史记录)
        </button>
      </div>

      {/* STAGE 1: File Capture & Subject Trial Area */}
      {!ocrResult && !isOcrLoading && (
        <div className="space-y-6">
          
          {/* Upload Hub Grid Component */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`cursor-pointer transition-all border-2 border-dashed rounded-2xl p-8 md:p-12 text-center flex flex-col items-center justify-center gap-4 ${
              isDragging 
                ? "border-emerald-500 bg-emerald-50/40" 
                : "border-slate-300 hover:border-emerald-400 bg-white shadow-sm hover:shadow-md"
            }`}
          >
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-inner">
              <Upload className="w-7 h-7" />
            </div>
            
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-800 text-lg">传入学生作业/错题本快照</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                拖拽错题图片到这里，或从相册选择文件上传。支持中文、公式、英汉混排等。
              </p>
            </div>

            {/* Core input triggers */}
            <div className="flex flex-col sm:flex-row items-center gap-3 mt-2 w-full max-w-md justify-center">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto px-5 py-2.5 bg-white border border-gray-300 hover:border-emerald-500 text-gray-700 text-sm rounded-xl font-medium transition-colors cursor-pointer flex items-center justify-center gap-2 hover:text-emerald-600"
              >
                <FileText className="w-4 h-4 text-gray-400 group-hover:text-emerald-500" />
                选择本地照片
              </button>
              
              <button
                onClick={() => setIsCameraOpen(true)}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-medium rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                启动相机拍照
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Quick Trial Presets (Outstanding Developer Experience) */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Sparkle className="w-3.5 h-3.5 text-amber-500" />
              极速评估：试一试经典学科错题免上传体验
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SAMPLE_PRESETS.map((preset, index) => {
                const colors = getSubjectColorClasses(preset.subject);
                return (
                  <button
                    key={index}
                    onClick={() => loadPreset(preset)}
                    className="group border border-white hover:border-slate-200 bg-white p-4 rounded-xl text-left hover:shadow-sm cursor-pointer transition-all flex flex-col justify-between gap-3 h-full"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <SubjectBadge subject={preset.subject} size="sm" />
                        <span className="text-[10px] text-gray-400">难度: {preset.difficulty}</span>
                      </div>
                      <h5 className="font-semibold text-slate-800 text-xs line-clamp-1 group-hover:text-emerald-600 transition-colors">
                        {preset.title}
                      </h5>
                      <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                        {preset.description}
                      </p>
                    </div>
                    <div className="flex items-center text-[10px] text-emerald-600 font-medium pt-1 border-t border-slate-50">
                      一键快速导入模组 
                      <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* STAGE 2: Scanning & Processing HUD with Hologram style */}
      {isOcrLoading && (
        <div className="bg-slate-900 rounded-3xl p-8 text-center text-white space-y-6 relative overflow-hidden shadow-2xl min-h-[350px] flex flex-col justify-center items-center">
          {/* Moving scanliner line animation */}
          <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-emerald-500/20 via-emerald-400 to-emerald-500/20 animate-scanner top-0 shadow-[0_0_15px_#10b981]"></div>
          
          {/* Ambient light ring background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none"></div>

          <div className="relative">
            <div className="w-20 h-20 bg-neutral-800 rounded-2xl flex items-center justify-center border border-white/10 shadow-lg relative animate-pulse">
              <Camera className="w-9 h-9 text-emerald-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
            </div>
          </div>

          <div className="space-y-2 max-w-sm relative">
            <h3 className="text-lg font-bold tracking-tight">正在调集大模型AI进行智能OCR识题...</h3>
            <p className="text-xs text-neutral-400">我们正在将试卷内容智能转换为结构化多媒体错题格式</p>
            
            {/* Displaying staggered log values */}
            <div className="mt-8 bg-black/40 border border-white/5 py-2.5 px-4 rounded-xl text-left font-mono text-[11px] text-emerald-300 min-h-[34px] w-72 md:w-80 mx-auto truncate text-center">
              {scanStep}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3: OCR Correction & Setup Form */}
      {ocrResult && !isOcrLoading && !generatedSimilars && (
        <div className="bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden animate-fadeIn">
          
          {/* Header Action Controls */}
          <div className="bg-slate-50 px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <SubjectBadge subject={ocrResult.subject} />
              <h3 className="font-bold text-slate-900 tracking-tight text-sm">第一步：核对并修正提取的错题信息</h3>
            </div>
            
            <button
              onClick={() => {
                setOcrResult(null);
                setSelectedImage(null);
              }}
              className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors font-medium self-start sm:self-center"
            >
              放弃并重摄
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Visual Column: Left (Original Image or parsed representation) */}
            <div className="md:col-span-5 space-y-4">
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
                原始作业抓拍/快照
              </span>
              {selectedImage ? (
                <div className="bg-slate-50 border border-slate-100 rounded-xl overflow-hidden p-2 flex items-center justify-center max-h-[320px]">
                  <img
                    src={selectedImage}
                    alt="Uploaded question snapshot"
                    className="max-h-[300px] object-contain rounded-lg shadow-sm"
                  />
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-100 rounded-xl h-48 flex flex-col items-center justify-center p-4 text-center">
                  <FileText className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-xs text-gray-400">此题目由样例直接生成，无本地实体相册图片。</p>
                </div>
              )}

              {/* Subject Tag parameters */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    所属学科
                  </label>
                  <select
                    value={ocrResult.subject}
                    onChange={(e) => setOcrResult({ ...ocrResult, subject: e.target.value })}
                    className="w-full text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-lg p-2 focus:border-emerald-500 focus:outline-none"
                  >
                    {["数学", "英语", "语文", "物理", "化学", "生物", "历史", "地理", "政治", "其他"].map((subj) => (
                      <option key={subj} value={subj}>{subj}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    预计难度
                  </label>
                  <select
                    value={ocrResult.difficulty}
                    onChange={(e) => setOcrResult({ ...ocrResult, difficulty: e.target.value })}
                    className="w-full text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-lg p-2 focus:border-emerald-500 focus:outline-none"
                  >
                    {["简单", "中等", "困难"].map((diff) => (
                      <option key={diff} value={diff}>{diff}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Editable Content Column: Right */}
            <div className="md:col-span-7 space-y-5">
              
              {/* Question Textarea */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>识别出的题目正文题干：</span>
                  <span className="text-[10px] text-emerald-600 font-normal">支持编辑或手动输入补充</span>
                </label>
                <textarea
                  rows={4}
                  value={ocrResult.originalText}
                  onChange={(e) => setOcrResult({ ...ocrResult, originalText: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl p-4 text-sm text-slate-800 leading-relaxed font-sans focus:border-emerald-500 focus:outline-none bg-slate-50/50"
                  placeholder="请输入完整原题目内容..."
                />
              </div>

              {/* Options Array editor (only rendered nicely if choice question) */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>选项列表 (每行填一个选项，留空代表非选择题)：</span>
                </label>
                <textarea
                  rows={2}
                  value={ocrResult.options && ocrResult.options.length > 0 ? ocrResult.options.join("\n") : ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    const parsedOptions = val ? val.split("\n").filter(o => o.trim() !== "") : [];
                    setOcrResult({ ...ocrResult, options: parsedOptions });
                  }}
                  className="w-full border border-gray-200 rounded-xl p-3 text-xs text-slate-700 leading-relaxed font-mono focus:border-emerald-500 focus:outline-none"
                  placeholder="例如:&#13;A. 选项A内容&#13;B. 选项B内容"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Standard / Real Answer */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    标准正确解答 / 答案：
                  </label>
                  <input
                    type="text"
                    value={ocrResult.correctAnswer || ""}
                    onChange={(e) => setOcrResult({ ...ocrResult, correctAnswer: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 text-xs text-slate-800 font-medium focus:border-emerald-500 focus:outline-none"
                    placeholder="例如: A 或是 px ⩽ 2"
                  />
                </div>

                {/* Core Knowledge Point Tag */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                    核心知识点诊断:
                  </label>
                  <input
                    type="text"
                    value={ocrResult.knowledgePoint || ""}
                    onChange={(e) => setOcrResult({ ...ocrResult, knowledgePoint: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 text-xs text-slate-800 font-medium focus:border-emerald-500 focus:outline-none bg-emerald-50/30 border-dashed border-emerald-300"
                    placeholder="如：现在完成时 / 欧姆定律"
                  />
                </div>
              </div>

              {/* Generate Trigger Panel */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={generateSimilars}
                  disabled={isGenerating || !ocrResult.originalText || !ocrResult.knowledgePoint}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-98 disabled:opacity-40"
                >
                  {isGenerating ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      名师AI正在智能编题中 (需要 10秒)...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      分析知识点，生成举一反三题目 (3道)
                    </>
                  )}
                </button>
              </div>

              {ocrError && (
                <div className="flex items-center gap-2 text-rose-600 bg-rose-50 text-xs p-3 rounded-xl border border-rose-100">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{ocrError}</span>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* STAGE 4: Generating load overlay */}
      {isGenerating && (
        <div className="bg-white rounded-2xl border border-slate-150 p-12 text-center flex flex-col justify-center items-center shadow-sm space-y-6 animate-pulse">
          <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 border border-amber-100 animate-spin">
            <RefreshCw className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-sm">
            <h3 className="font-bold text-slate-800 text-lg">正在基于核心知识点构建变式题库...</h3>
            <p className="text-xs text-gray-400">
              大模型正分析【{ocrResult?.knowledgePoint}】中学生的常犯错点，以保障生成的 3 道题分别从不同梯度测试公式漏洞并附加高品质避坑指引。
            </p>
          </div>
        </div>
      )}

      {/* STAGE 5: Synthesis Response Workout Display */}
      {generatedSimilars && ocrResult && (
        <div className="space-y-8 animate-slideUp">
          
          {/* Top Quick Status Nav Card */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-5 md:p-6 text-white shadow flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <span className="bg-white/20 text-xs font-semibold px-2 py-0.5 rounded uppercase tracking-wider">
                举一反三生成完毕
              </span>
              <h3 className="font-bold text-lg">已基于核心考点【{ocrResult.knowledgePoint}】自动拓展 3 道题目</h3>
              <p className="text-xs text-emerald-50/90 leading-relaxed">
                这些题目针对同一考点的不同角度进行了变式变形。解析部分已经强化高亮了【易错点提示】。
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isSaved ? (
                <div className="bg-white/20 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  已存储至您的错题本
                </div>
              ) : (
                <button
                  onClick={saveToBook}
                  className="px-5 py-2.5 bg-white hover:bg-emerald-50 text-emerald-700 font-semibold text-xs md:text-sm rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  💾 保存当前整套记录
                </button>
              )}
              
              <button
                onClick={() => {
                  setGeneratedSimilars(null);
                  setIsSaved(false);
                }}
                className="px-4 py-2.5 bg-emerald-700/50 hover:bg-emerald-700/80 text-white rounded-xl text-xs md:text-sm cursor-pointer transition-colors"
              >
                修改原题干
              </button>
            </div>
          </div>

          {/* Double Column Breakdown: Left (Original), Right (Expand items) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Hand: Original Wrong Question reference sticky box */}
            <div className="lg:col-span-4 lg:self-start lg:sticky lg:top-4 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                当前核心对照原题
              </h4>
              
              <div className="bg-slate-50 border border-slate-150 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <SubjectBadge subject={ocrResult.subject} />
                  <span className="text-[10px] text-gray-400 font-mono">诊断原错题</span>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed font-sans whitespace-pre-wrap">
                    {ocrResult.originalText}
                  </p>

                  {ocrResult.options && ocrResult.options.length > 0 && (
                    <div className="grid grid-cols-1 gap-1 pt-2">
                      {ocrResult.options.map((opt, i) => (
                        <div key={i} className="text-xs text-gray-600 font-sans pl-2 py-0.5 border-l-2 border-slate-200">
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">核心考点</span>
                    <span className="font-medium text-slate-800">{ocrResult.knowledgePoint}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">标准答案</span>
                    <span className="font-semibold text-emerald-600">{ocrResult.correctAnswer || "暂无"}</span>
                  </div>
                </div>

                {selectedImage && (
                  <div className="pt-2">
                    <img
                      src={selectedImage}
                      alt="Thumbnail snippet"
                      className="w-full h-24 object-cover rounded-lg border border-slate-200 opacity-80"
                    />
                  </div>
                )}
              </div>

              {/* Entire Suite Regenerator Trigger */}
              <button
                onClick={generateSimilars}
                className="w-full py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-slate-350 rounded-xl text-xs font-semibold cursor-pointer transition-colors shadow-sm flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                全部重新生成这 3 道题
              </button>
            </div>

            {/* Right Hand: 3 Similar expansion Cards */}
            <div className="lg:col-span-8 space-y-6">
              
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                <span>🎯 “举一反三”变式考查练习 (共3道)</span>
                <span className="text-[10px] text-amber-600 lowercase">【易错点】关键词已特别高亮</span>
              </h4>

              {generatedSimilars.map((sim, index) => (
                <div 
                  key={sim.id} 
                  className="bg-white border border-slate-200 hover:border-slate-250 rounded-2xl shadow-sm transition-all overflow-hidden"
                >
                  {/* Card Title Bar */}
                  <div className="bg-slate-50/50 px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="font-semibold text-slate-800 text-xs tracking-tight">
                        变式测试例题 {index + 1}
                      </span>
                    </div>

                    <button
                      onClick={() => regenerateSingleQuestion(index)}
                      className="px-2.5 py-1 text-[10px] bg-white border border-slate-200 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 transition-all rounded-md font-medium cursor-pointer flex items-center gap-1"
                      title="如果不满意这道题，点击单道重新生成"
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                      换一题
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    {/* Problem prompt */}
                    <div className="bg-slate-50/30 p-2.5 rounded-xl">
                      <p className="text-slate-800 text-sm leading-relaxed font-sans font-medium whitespace-pre-wrap">
                        {sim.questionText}
                      </p>
                    </div>

                    {/* Choice options if available */}
                    {sim.options && sim.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2">
                        {sim.options.map((opt, oIdx) => (
                          <div key={oIdx} className="text-xs text-gray-600 hover:text-slate-800 font-sans p-2 bg-slate-50 rounded-lg">
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Standard Key block layout */}
                    <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-3 flex items-center justify-between text-xs my-1">
                      <span className="text-emerald-800 font-semibold block">【参考答案】</span>
                      <span className="font-bold text-emerald-600 text-sm">{sim.correctAnswer}</span>
                    </div>

                    {/* Analysis Section featuring amber Warning Block */}
                    <div className="bg-amber-50/30 border border-amber-500/10 rounded-xl p-4 space-y-2 mt-2">
                      <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-amber-500" />
                        解析与易错避坑剖析
                      </span>
                      <div>
                        {renderExplanationWithHighlights(sim.explanation)}
                      </div>
                    </div>

                  </div>
                </div>
              ))}

            </div>

          </div>

        </div>
      )}

      {/* Camera Capture Absolute Dialog */}
      {isCameraOpen && (
        <CameraCapture
          onCapture={callServerOcr}
          onClose={() => setIsCameraOpen(false)}
        />
      )}

    </div>
  );
}
