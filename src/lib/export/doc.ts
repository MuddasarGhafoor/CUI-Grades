/**
 * What an exported result shows, worked out once and drawn twice: as a PNG (image.ts) and as the
 * printable sheet (components/export/print-sheet.tsx). The image is a compact summary (figures
 * and table); the printed sheet adds the notes and blocks marked "printed sheet only".
 * Each calculator page builds its own ExportDoc from its own data, so the pages stay independent.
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
  /** Printed sheet only: a thin bar under the text, filled 0 to 100%. No tone draws it empty. */
  bar?: { percent: number; tone?: ExportTone };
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

/** One line of a details block: "Highest GPA · 3.73 · Semester 4". */
export type ExportDetail = { label: string; value: string; note?: string; tone?: ExportTone };

/** A bar out of 4.00. A null value draws an empty bar with "-". */
export type ExportBar = { label: string; value: number | null; strong?: boolean };

/** One point of the trend chart: a semester's GPA and the CGPA right after it. */
export type ExportTrendPoint = { label: string; gpa: number; cgpa: number };

/**
 * A block below the table on the printed sheet (the image stays a compact summary).
 * Half blocks sit two to a row; wide ones take the whole row.
 */
export type ExportSection = { title: string; wide?: boolean; footnote?: string } & (
  | { kind: "details"; items: ExportDetail[] }
  | { kind: "bars"; bars: ExportBar[] }
  | { kind: "trend"; points: ExportTrendPoint[] }
);

export type ExportDoc = {
  /** "Semester Result", "CGPA Result". */
  title: string;
  /** Colour of the title's underline. */
  tone: ExportTone;
  /**
   * Image only: written on the title's line, on the right, e.g. the subject on Internal Marks.
   * The printed sheet already names it in the table's title.
   */
  subtitle?: string;
  /** Always three figure cards. */
  stats: [ExportStat, ExportStat, ExportStat];
  tableTitle: string;
  columns: ExportColumn[];
  rows: ExportRow[];
  emptyText: string;
  /** Printed sheet only: small notes under the table, e.g. why a row is left out. */
  tableNotes?: string[];
  /** Printed sheet only: the blocks under the table. */
  sections?: ExportSection[];
  /** False until there is something worth exporting; the buttons stay disabled until then. */
  ready: boolean;
  generatedAt: Date;
};

export function formatResultDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
