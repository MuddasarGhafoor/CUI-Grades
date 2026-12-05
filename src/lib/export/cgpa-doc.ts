import { cgpaResult, formatChange, formatChangePercent, formatMargin, isFlat, type CgpaResult } from "../cgpa";
import { formatGpa, formatMarks } from "../format";
import { gpaTone } from "../tones";
import type { AppData } from "../types";
import type { ExportDoc, ExportRow, ExportTone } from "./doc";

/** The sum under the table: the CGPA formula, or how typed CGPAs were turned into GPAs. */
function exportNote(result: CgpaResult): string | undefined {
  if (result.steps.length === 0) return undefined;
  if (result.input === "cgpa") {
    const margin = result.margin === null ? "" : ` Each can be off by up to ${formatMargin(result.margin)}, as the portal rounds CGPA.`;
    return `Each GPA = (CGPA after × credit hours so far − CGPA before × credit hours before) ÷ that semester's credit hours.${margin}`;
  }
  return `CGPA = ${result.working[0]}`;
}

/** The CGPA page's export, for whichever mode is on screen. Uses the CGPA page's data only. */
export function buildCgpaExport(data: AppData): ExportDoc {
  const result = cgpaResult(data.cgpa);
  const quick = result.mode === "quick";
  const toneOf = (gpa: number): ExportTone => gpaTone(gpa) ?? "rose";

  let changeTone: ExportTone = "blue";
  let changeNote = quick ? "Needs both rows" : "Needs two semesters";
  if (result.change !== null && result.before !== null) {
    changeTone = isFlat(result.change) ? "blue" : result.change > 0 ? "green" : "rose";
    changeNote = `${result.changePercent === null ? "" : `${formatChangePercent(result.changePercent)} `}from ${formatGpa(result.before)}`;
  }

  const stats: ExportDoc["stats"] = [
    { label: "CGPA", value: formatGpa(result.cgpa), note: "Out of 4.00", tone: "violet" },
    {
      label: "Credit Hours",
      value: result.credits > 0 ? formatMarks(result.credits) : "-",
      note: quick ? "Before plus this semester" : `${result.counted} of ${result.total} semesters counted`,
      tone: "teal",
    },
    { label: "Change", value: result.change === null ? "-" : formatChange(result.change), note: changeNote, tone: changeTone },
  ];

  const total: ExportRow | null =
    result.cgpa === null
      ? null
      : {
          highlight: true,
          cells: quick
            ? [
                { text: result.steps.length === 2 ? "New CGPA" : "CGPA", strong: true },
                { text: formatMarks(result.credits), strong: true },
                { text: result.cgpa.toFixed(2), strong: true, tone: "violet" },
              ]
            : [
                { text: "" },
                { text: "Overall", strong: true },
                { text: formatMarks(result.credits), strong: true },
                { text: "" },
                { text: result.cgpa.toFixed(2), strong: true, tone: "violet" },
              ],
        };

  const rows: ExportRow[] = quick
    ? result.steps.map((s) => ({
        cells: [
          { text: s.kind === "cgpa" ? "CGPA Before This Semester" : "This Semester GPA" },
          { text: formatMarks(s.credits), muted: true },
          { text: s.gpa.toFixed(2), strong: true, tone: toneOf(s.gpa) },
        ],
      }))
    : result.steps.map((s) => ({
        cells: [
          { text: String(s.number ?? ""), muted: true },
          { text: s.label, strong: true },
          { text: formatMarks(s.credits), muted: true },
          { text: s.gpa.toFixed(2), strong: true, tone: toneOf(s.gpa) },
          { text: s.cgpa.toFixed(2), strong: true },
        ],
      }));
  if (total) rows.push(total);

  return {
    title: "CGPA Result",
    tone: "violet",
    stats,
    tableTitle: quick ? "Calculation" : "Semesters",
    columns: quick
      ? [
          { label: "Entry", align: "left", width: 0.5 },
          { label: "Credit Hours", align: "center", width: 0.25 },
          { label: "GPA", align: "right", width: 0.25 },
        ]
      : [
          { label: "#", align: "center", width: 0.08 },
          { label: "Semester", align: "left", width: 0.38 },
          { label: "Credits", align: "center", width: 0.16 },
          { label: "GPA", align: "center", width: 0.18 },
          { label: "CGPA", align: "right", width: 0.2 },
        ],
    rows,
    emptyText: "No semesters yet.",
    note: exportNote(result),
    ready: result.cgpa !== null,
    generatedAt: new Date(),
  };
}
