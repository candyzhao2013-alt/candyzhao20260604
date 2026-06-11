/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Setup body parsers with expanded capacity for base64 OCR images
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Shared server-side Gemini client setup
// AI Studio automatically injects process.env.GEMINI_API_KEY
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy-key-for-development",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// 1. OCR Wrong Question extraction endpoint
app.post("/api/ocr", async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "No image content provided." });
    }

    // Prepare content parts for Gemini
    // Clean up standard base64 markers if sent in the payload
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    
    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg", // standard fallback
        data: base64Data,
      },
    };

    const textPart = {
      text: `你是一个专业的全科智能错题本助手。请帮我识别并分析这张包含错题的图片。
请按照以下要求识别并提取信息：
1. 提取完整的题目文本内容（若有公式，请转换成易读的排版或LaTeX/文本形式）。若图片包含多个题目，请专注于用户做错或特意圈出的那一题。
2. 提取题目选项（仅在单选、多选等选择题时存在），形成格式清晰的选项数组。如果是填空/解答题，请返回空数组。
3. 提取用户原答案（如图片中有书写原答案或是批改痕迹如打叉的选项）。如果无法确定，请返回空字符串。
4. 即使图片中没有写明标准正确答案，你也必须替用户解答这道错题，并提供最标准的正确答案。
5. 推断该错题所属的核心知识点 (knowledgePoint)，例如：“一元二次方程根的判别式”、“现在完成时”、“欧姆定律”、“等腰三角形性质”。要求精炼，不超过15个字。
6. 判断该错题的所属学科 (subject)，例如“数学”、“英语”、“物理”、“化学”、“语文”、“生物”、“历史”、“地理”、“政治”或“其他”。
7. 评估该错题的推荐难度水平 (difficulty)，可选：“简单”、“中等”、“困难”。`,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalText: { 
              type: Type.STRING, 
              description: "提取的题目完整正文文本，保留分行和必要排版，数学符号用通俗字符或LaTeX表示" 
            },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "题目选项数组，如 ['A. x > 1', 'B. x < -1']。非选择题返回空数组"
            },
            userAnswer: { 
              type: Type.STRING, 
              description: "识别出的用户原错答案，未识别到则为空字符串" 
            },
            correctAnswer: { 
              type: Type.STRING, 
              description: "这道题的正确解答标准答案，如果是选择题返回对应选项，解答题/填空题返回正确结果数值或文字" 
            },
            knowledgePoint: { 
              type: Type.STRING, 
              description: "该题考察的、全国通用的核心知识点名称，需精炼、便于分类（不超过15字）" 
            },
            difficulty: { 
              type: Type.STRING, 
              description: "难度评估，必须是 '简单'、'中等' 或 '困难' 之一" 
            },
            subject: { 
              type: Type.STRING, 
              description: "学科分类，如：数学、物理、化学、英语、语文、其他" 
            }
          },
          required: ["originalText", "knowledgePoint", "difficulty", "subject"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Gemini returned empty OCR text");
    }

    const ocrData = JSON.parse(response.text.trim());
    return res.json(ocrData);
  } catch (error: any) {
    console.error("OCR API Error:", error);
    return res.status(500).json({ 
      error: "错题识别失败，请确保图片清晰且网络连接正常。",
      details: error?.message || error
    });
  }
});

// 2. Synthesize Similar Questions (举一反三)
app.post("/api/generate", async (req, res) => {
  try {
    const { originalText, options, knowledgePoint, subject, difficulty } = req.body;
    
    if (!originalText || !knowledgePoint) {
      return res.status(400).json({ error: "Missing required parameters (originalText or knowledgePoint)." });
    }

    const optionsPrompt = (options && options.length > 0) 
      ? `并且它是选择题，原选项为为: \n${options.join("\n")}` 
      : "";

    const systemPrompt = `你是一个具有多年命题与教学经验的特级教师。用户的学术科目是：${subject || "全科"}，核心知识点是：【${knowledgePoint}】。
由于用户在关于这个知识点的这道题上犯了错，请针对性地生成 3 道“举一反三”的变式相似题目。

生成题目要求：
1. **覆盖同一知识点**：题目必须精准测试【${knowledgePoint}】这一知识点。可以是该知识点的不同侧面、公式变形，或者情境迁移。
2. **渐进梯度或同等难度**：难度维持在${difficulty || "中等"}水平，可以有轻微的梯度。
3. **选项匹配**：如果原题目是选择题，生成的变式题最好也提供A、B、C、D四个选项。如果是解答题、填空题，则变式题直接作为填空或解答形式。
4. **易错点透析（核心）**：提供正确答案。并且，解析(explanation)部分必须深度剖析本题的【易错点】，例如指出“这里孩子最容易漏掉x=0的边界讨论”或“计算容易混淆正负号”、“此词与过去完成时混淆”等，字里行间要有极强的教学指导价值。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `原题内容：
${originalText}
${optionsPrompt}

请智能生成 3 道针对核心知识点【${knowledgePoint}】的举一反三变式题。请以结构化JSON方案返回。`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            similarQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "题目唯一ID，按顺序命名，如 sim-1, sim-2, sim-3" },
                  questionText: { type: Type.STRING, description: "变式题目的题干完整正文文本。如有数学运算或精妙用语，请书写清晰。" },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "如果是选择题，提供4个格式如 'A. 选项1' 的选项数组；非选择题请输出空数组。"
                  },
                  correctAnswer: { type: Type.STRING, description: "这道变式题的正确答案。" },
                  explanation: { type: Type.STRING, description: "不仅包含详细的解答步骤，而且必须有【易错点专项提醒】，警告学生本题最易跌入的思维或计算陷阱。" }
                },
                required: ["id", "questionText", "correctAnswer", "explanation"]
              }
            }
          },
          required: ["similarQuestions"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Gemini returned empty generation text");
    }

    const genData = JSON.parse(response.text.trim());
    return res.json(genData);
  } catch (error: any) {
    console.error("Generate Similars Error:", error);
    return res.status(500).json({ 
      error: "生成举一反三题目失败，请重新生成或稍后重试。",
      details: error?.message || error
    });
  }
});

// Serve frontend assets
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with Vite hmr middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    // Production client asset servings
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Serving static production files from ${distPath}`);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[错题反思打印机] FULL STACK SERVER RUNNING AT http://localhost:${PORT}`);
  });
}

setupServer();
