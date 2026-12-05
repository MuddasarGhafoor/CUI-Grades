"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LogoMark } from "@/components/brand/logo";
import { formatResultDate, type ExportCell, type ExportTone } from "@/lib/export/doc";
import { useAppData } from "@/lib/store";
import { useIsClient } from "@/lib/use-is-client";
import { EXPORTS, type ExportPage } from "./export-actions";

/** Pages with a printable result, and which export each one uses. */
const RESULT_PAGES: { path: string; page: ExportPage }[] = [
  { path: "/gpa-calculator", page: "gpa" },
  { path: "/cgpa-calculator", page: "cgpa" },
];

/** Fixed print colours (paper is always light): text and soft background for each tone. */
const PRINT_TONE: Record<ExportTone, { fg: string; bg: string }> = {
  teal: { fg: "#0f766e", bg: "#ecfdf8" },
  blue: { fg: "#1d4ed8", bg: "#eff6ff" },
  violet: { fg: "#6d28d9", bg: "#f5f3ff" },
  green: { fg: "#15803d", bg: "#dcfce7" },
  amber: { fg: "#b45309", bg: "#fef3c7" },
  rose: { fg: "#be123c", bg: "#ffe4e6" },
};

const PRINT = { line: "#e2e8f0", head: "#f1f5f9", muted: "#64748b" };

const TH = "px-3.5 py-2.5 text-[9pt] font-semibold uppercase tracking-wide";
const TD = "px-3.5 py-2.5";
const ALIGN = { left: "text-left", center: "text-center", right: "text-right" } as const;

function Cell({ cell }: { cell: ExportCell }) {
  if (cell.badge && cell.tone) {
    const tone = PRINT_TONE[cell.tone];
    return (
      <span className="rounded-md px-2 py-0.5 text-[9.5pt] font-semibold" style={{ color: tone.fg, background: tone.bg }}>
        {cell.text}
      </span>
    );
  }
  const color = cell.tone ? PRINT_TONE[cell.tone].fg : cell.muted ? PRINT.muted : undefined;
  return (
    <span className={cell.strong ? "font-semibold" : undefined} style={{ color }}>
      {cell.text}
    </span>
  );
}

/**
 * A colourful, printer-friendly result sheet. On the GPA and CGPA pages, printing
 * (or "Save as PDF") shows only this sheet instead of the interactive page.
 * Must be a direct child of <body>; the CSS in globals.css does the switching.
 */
export function PrintSheet() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const data = useAppData();
  const match = RESULT_PAGES.find((p) => pathname.startsWith(p.path)) ?? null;
  const active = match !== null;

  useEffect(() => {
    const root = document.documentElement;
    if (active) root.dataset.printSheet = "";
    else delete root.dataset.printSheet;
    return () => {
      delete root.dataset.printSheet;
    };
  }, [active]);

  if (!isClient || !match) return null;
  const doc = EXPORTS[match.page].build(data);
  const title = PRINT_TONE[doc.tone];

  return (
    // print-color-adjust keeps the background tints when printing or saving as PDF.
    <div id="print-sheet" className="text-[10.5pt] text-[#0f172a] [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
      <header
        className="flex items-center justify-between rounded-xl px-6 py-5"
        style={{ background: title.bg, border: `1px solid ${PRINT.line}` }}
      >
        <span className="flex items-center gap-2.5">
          <LogoMark size={26} className="text-[#0f172a]" />
          <span className="font-display text-xl">CUI-Grades</span>
        </span>
        <span className="text-right">
          <span className="block font-display text-2xl" style={{ color: title.fg }}>
            {doc.title}
          </span>
          <span className="block text-[9pt]" style={{ color: PRINT.muted }}>
            {formatResultDate(doc.generatedAt)}
          </span>
        </span>
      </header>

      <dl className="mt-7 grid grid-cols-3 gap-4">
        {doc.stats.map((s) => {
          const tone = PRINT_TONE[s.tone];
          return (
            <div key={s.label} className="rounded-xl px-5 py-4" style={{ background: tone.bg, border: `1px solid ${PRINT.line}` }}>
              <dt className="text-[9pt] font-semibold uppercase tracking-wide" style={{ color: PRINT.muted }}>
                {s.label}
              </dt>
              <dd className="mt-1 font-display text-[26pt] leading-none" style={{ color: tone.fg }}>
                {s.value}
              </dd>
              <dd className="mt-2 text-[9pt]" style={{ color: PRINT.muted }}>
                {s.note}
              </dd>
            </div>
          );
        })}
      </dl>

      <h2 className="mb-3 mt-8 text-[12pt] font-semibold">{doc.tableTitle}</h2>
      <div className="overflow-hidden rounded-xl" style={{ border: `1px solid ${PRINT.line}` }}>
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr style={{ background: PRINT.head, color: PRINT.muted }}>
              {doc.columns.map((col) => (
                <th key={col.label} className={`${TH} ${ALIGN[col.align]}`} style={{ width: `${col.width * 100}%` }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {doc.rows.length === 0 && (
              <tr>
                <td colSpan={doc.columns.length} className={TD} style={{ color: PRINT.muted }}>
                  {doc.emptyText}
                </td>
              </tr>
            )}
            {doc.rows.map((row, i) => (
              <tr
                key={i}
                style={{
                  borderTop: `1px solid ${PRINT.line}`,
                  background: row.highlight ? title.bg : i % 2 ? "#fafafa" : "#ffffff",
                }}
              >
                {row.cells.map((cell, c) => (
                  <td key={c} className={`${TD} ${ALIGN[doc.columns[c]?.align ?? "left"]}`}>
                    <Cell cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {doc.note && (
        <p className="mt-4 break-words font-mono text-[9.5pt]" style={{ color: PRINT.muted }}>
          {doc.note}
        </p>
      )}

      <footer className="mt-10 border-t pt-4 text-[8.5pt]" style={{ borderColor: PRINT.line, color: PRINT.muted }}>
        Unofficial calculation on the CUI grading scale for students admitted in Fall 2021 or later. Not affiliated
        with COMSATS University Islamabad.
      </footer>
    </div>
  );
}
