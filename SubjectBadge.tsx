/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface SubjectBadgeProps {
  subject: string;
  size?: "sm" | "md";
}

export function getSubjectColorClasses(subject: string) {
  const norm = (subject || "").trim();
  switch (norm) {
    case "数学":
      return {
        bg: "bg-blue-50 text-blue-700 border-blue-100",
        solid: "bg-blue-600 text-white"
      };
    case "英语":
      return {
        bg: "bg-indigo-50 text-indigo-700 border-indigo-100",
        solid: "bg-indigo-600 text-white"
      };
    case "语文":
      return {
        bg: "bg-rose-50 text-rose-700 border-rose-100",
        solid: "bg-rose-600 text-white"
      };
    case "物理":
      return {
        bg: "bg-purple-50 text-purple-700 border-purple-100",
        solid: "bg-purple-600 text-white"
      };
    case "化学":
      return {
        bg: "bg-teal-50 text-teal-700 border-teal-100",
        solid: "bg-teal-600 text-white"
      };
    case "生物":
      return {
        bg: "bg-emerald-50 text-emerald-700 border-emerald-100",
        solid: "bg-emerald-600 text-white"
      };
    case "历史":
    case "地理":
    case "政治":
      return {
        bg: "bg-amber-50 text-amber-700 border-amber-100",
        solid: "bg-amber-600 text-white"
      };
    default:
      return {
        bg: "bg-slate-50 text-slate-700 border-slate-100",
        solid: "bg-slate-600 text-white"
      };
  }
}

export default function SubjectBadge({ subject, size = "md" }: SubjectBadgeProps) {
  const colors = getSubjectColorClasses(subject);
  const sizeClass = size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center font-medium rounded border ${colors.bg} ${sizeClass} transition-all tracking-wider`}
    >
      {subject || "全科"}
    </span>
  );
}
