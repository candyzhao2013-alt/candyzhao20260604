/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SimilarQuestion {
  id: string;
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string; // Detailed explanation emphasizing common errors / easy-to-err points
}

export interface WrongQuestion {
  id: string;
  title?: string;
  originalText: string;
  originalImage?: string; // base64 representation or standard source
  options?: string[];
  userAnswer?: string;
  correctAnswer?: string;
  knowledgePoint: string;
  difficulty: "简单" | "中等" | "困难" | string;
  subject: string;
  createdAt: string;
  similarQuestions: SimilarQuestion[];
}

export interface OCRResult {
  originalText: string;
  options?: string[];
  userAnswer?: string;
  correctAnswer?: string;
  knowledgePoint: string;
  difficulty: string;
  subject: string;
}

export interface GenerationResult {
  similarQuestions: SimilarQuestion[];
}
