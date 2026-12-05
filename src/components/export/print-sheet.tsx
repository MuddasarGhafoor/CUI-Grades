"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LogoMark } from "@/components/brand/logo";
import { formatResultDate, type ExportCell, type ExportSection } from "@/lib/export/doc";
import { useAppData } from "@/lib/store";
import { useIsClient } from "@/lib/use-is-client";
import { EXPORTS, type ExportPage } from "./export-actions";
import { PRINT, PRINT_TONE } from "./print-colors";
import { PrintSection } from "./print-sections";

/** Pages with a printable result, and which export each one uses. */
const RESULT_PAGES: { path: string; page: ExportPage }[] = [
  { path: "/internal-marks", page: "internal" },
  { path: "/gpa-calculator", page: "gpa" },
  { path: "/cgpa-calculator", page: "cgpa" },
];

/** Printable area of the page in mm: A4 less the 12 mm margins set by @page in globals.css. */
const PAGE_MM = { width: 186, height: 273 };
const PX_PER_MM = 96 / 25.4;

/**
 * Shrinks the sheet just enough to fit on one page. It is laid out off screen to measure it, then
 * zoomed; its width grows by the same amount, so after zooming it still fills the page from edge
 * to edge. A wider sheet wraps less, so it is measured again at the new width (twice at most).
 */
function fitToOnePage(sheet: HTMLElement) {
  // A little room to spare, so rounding never pushes the last line onto a second page.
  const limit = PAGE_MM.height * PX_PER_MM * 0.98;
  const heightAt = (widthMm: number) => {
    sheet.style.cssText = `display:block;position:absolute;left:-10000px;top:0;width:${widthMm}mm`;
    return sheet.offsetHeight;
  };
  let zoom = 1;
  for (let pass = 0; pass < 3; pass++) {
    const printed = heightAt(PAGE_MM.width / zoom) * zoom;
    if (printed <= limit) break;
    zoom *= limit / printed;
  }
  if (zoom >= 1) {
    sheet.style.cssText = "";
    return;
  }
  const z = Math.floor(zoom * 1000) / 1000;
  sheet.style.cssText = `zoom:${z};width:${(PAGE_MM.width / z).toFixed(1)}mm`;
}

const TH = "px-3.5 py-2 text-[9pt] font-semibold uppercase tracking-wide";
const TD = "px-3.5 py-2";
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
  if (cell.bar) {
    // Text in the normal colour, with a thin bar under it in the cell's tone.
    const fill = cell.bar.tone ? PRINT_TONE[cell.bar.tone].fg : undefined;
    return (
      <span className="block">
        <span className={`block truncate ${cell.strong ? "font-semibold" : ""}`}>{cell.text}</span>
        <span className="mt-1.5 block h-[5px] overflow-hidden rounded-full" style={{ background: PRINT.track }}>
          <span className="block h-full rounded-full" style={{ width: `${fill ? cell.bar.percent : 0}%`, background: fill }} />
        </span>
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

/** Half blocks two to a row, wide ones on a row of their own. */
function Sections({ sections }: { sections: ExportSection[] }) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-4">
      {sections.map((section) => (
        <PrintSection key={section.title} section={section} />
      ))}
    </div>
  );
}

/**
 * A colourful, printer-friendly result sheet: the figures, the table with its notes, then the
 * page's other result blocks (details, comparison bars, trend). On the Internal Marks, GPA and CGPA pages,
 * printing (or "Save as PDF") shows only this sheet instead of the interactive page.
 * Must be a direct child of <body>; the CSS in globals.css does the switching.
 */
export function PrintSheet() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const data = useAppData();
  const match = RESULT_PAGES.find((p) => pathname.startsWith(p.path)) ?? null;
  const active = match !== null;
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.dataset.printSheet = "";
    const fit = () => {
      if (sheetRef.current) fitToOnePage(sheetRef.current);
    };
    const reset = () => {
      if (sheetRef.current) sheetRef.current.style.cssText = "";
    };
    window.addEventListener("beforeprint", fit);
    window.addEventListener("afterprint", reset);
    return () => {
      window.removeEventListener("beforeprint", fit);
      window.removeEventListener("afterprint", reset);
      delete root.dataset.printSheet;
    };
  }, [active]);

  if (!isClient || !match) return null;
  const doc = EXPORTS[match.page].build(data);
  const title = PRINT_TONE[doc.tone];

  return (
    // print-color-adjust keeps the background tints when printing or saving as PDF.
    <div ref={sheetRef} id="print-sheet" className="text-[10.5pt] text-[#0f172a] [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
      <header
        className="flex items-center justify-between rounded-xl px-6 py-4"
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

      <dl className="mt-5 grid grid-cols-3 gap-4">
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

      <h2 className="mb-2.5 mt-6 text-[12pt] font-semibold">{doc.tableTitle}</h2>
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
                className="break-inside-avoid"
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

      {doc.tableNotes && doc.tableNotes.length > 0 && (
        <ul className="mt-3 space-y-1 text-[9pt]" style={{ color: PRINT.muted }}>
          {doc.tableNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}

      {doc.sections && doc.sections.length > 0 && <Sections sections={doc.sections} />}
    </div>
  );
}
