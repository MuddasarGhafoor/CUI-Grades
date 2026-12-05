/**
 * What an exported result shows, worked out once and drawn twice: as a PNG (image.ts) and as the
 * printable sheet (components/export/print-sheet.tsx). Each calculator page builds its own
 * ExportDoc from its own data, so the pages stay independent.
 */

export type ExportTone = "teal" | "blue" | "violet" | "green" | "amber" | "rose";

export type ExportCell = {
  text: string;
  /** Grey, for less important values. */
  muted?: boolean;
  /** Bold. */
  strong?: boolean;
  /** Coloured text, or the badge colour when `badge` is set. */
  tone?: ExportTone;
  /** A small coloured badge, like a grade letter. */
  badge?: boolean;
};

export type ExportColumn = {
  label: string;
  align: "left" | "center" | "right";
  /** Share of the table width, 0 to 1. A table's widths add up to 1. */
  width: number;
};

export type ExportRow = {
  cells: ExportCell[];
  /** Shaded, e.g. the final CGPA row. */
  highlight?: boolean;
};

export type ExportStat = { label: string; value: string; note: string; tone: ExportTone };

export type ExportDoc = {
  /** "Semester Result", "CGPA Result". */
  title: string;
  /** Colour of the title's underline. */
  tone: ExportTone;
  /** Always three figure cards. */
  stats: [ExportStat, ExportStat, ExportStat];
  tableTitle: string;
  columns: ExportColumn[];
  rows: ExportRow[];
  emptyText: string;
  /** Optional line under the table, e.g. the CGPA working. */
  note?: string;
  /** False until there is something worth exporting; the buttons stay disabled until then. */
  ready: boolean;
  generatedAt: Date;
};

export function formatResultDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
