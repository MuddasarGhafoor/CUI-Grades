import type { ExportTone } from "@/lib/export/doc";

/** Fixed print colours (paper is always light): text and soft background for each tone. */
export const PRINT_TONE: Record<ExportTone, { fg: string; bg: string }> = {
  teal: { fg: "#0f766e", bg: "#ecfdf8" },
  blue: { fg: "#1d4ed8", bg: "#eff6ff" },
  violet: { fg: "#6d28d9", bg: "#f5f3ff" },
  green: { fg: "#15803d", bg: "#dcfce7" },
  amber: { fg: "#b45309", bg: "#fef3c7" },
  rose: { fg: "#be123c", bg: "#ffe4e6" },
};

/** Lines, header shading, grey text and the empty part of a bar. */
export const PRINT = { line: "#e2e8f0", head: "#f1f5f9", muted: "#64748b", track: "#e8edf3", fg: "#0f172a" };
