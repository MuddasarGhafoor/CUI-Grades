import {
  cgpaRemark,
  cgpaResult,
  formatChange,
  formatChangePercent,
  formatMargin,
  isFlat,
  leftOutNote,
  type CgpaResult,
  type CgpaStep,
} from "../cgpa";
import { formatGpa, formatMarks } from "../format";
import { gpaTone } from "../tones";
import type { AppData } from "../types";
import type { ExportCell, ExportDetail, ExportDoc, ExportRow, ExportSection, ExportTone } from "./doc";

const toneOf = (gpa: number): ExportTone => gpaTone(gpa) ?? "rose";
const changeTone = (change: number): ExportTone => (isFlat(change) ? "blue" : change > 0 ? "green" : "rose");

/** "+0.11 (+3.4%)", or null before there is a change. */
function changeText(result: CgpaResult): string | null {
  if (result.change === null) return null;
  const percent = result.changePercent === null ? "" : ` (${formatChangePercent(result.changePercent)})`;
  return `${formatChange(result.change)}${percent}`;
}

/** The numbers behind the CGPA, worded for the mode in use (as on the page's Details card). */
function detailsSection(result: CgpaResult): ExportSection {
  const step = (id: string) => result.steps.find((s) => s.id === id) ?? null;
  const gpaOf = (label: string, s: CgpaStep | null, note: (s: CgpaStep) => string): ExportDetail =>
    s ? { label, value: s.gpa.toFixed(2), note: note(s) } : { label, value: "-" };
  const credits: ExportDetail = { label: "Total Credit Hours", value: result.credits > 0 ? formatMarks(result.credits) : "-" };
  const change = changeText(result);
  const changeItem = (label: string): ExportDetail =>
    change === null || result.change === null ? { label, value: "-" } : { label, value: change, tone: changeTone(result.change) };

  const items: ExportDetail[] =
    result.mode === "quick"
      ? [
          gpaOf("CGPA Before", step("previous"), (s) => `${formatMarks(s.credits)} CH`),
          gpaOf("This Semester GPA", step("current"), (s) => `${formatMarks(s.credits)} CH`),
          credits,
          { label: "New CGPA", value: formatGpa(result.cgpa), tone: "violet" },
          changeItem("Change"),
        ]
      : [
          { label: "Semesters Counted", value: `${result.counted} of ${result.total}` },
          credits,
          gpaOf("Highest GPA", result.best, (s) => s.label),
          gpaOf("Lowest GPA", result.lowest, (s) => s.label),
          changeItem("Last Change"),
        ];

  return {
    kind: "details",
    title: "Details",
    items,
    // Semester-wise: the remark sits here (quick mode shows it under the comparison bars).
    footnote: result.mode === "semesters" && result.cgpa !== null ? cgpaRemark(result.cgpa) : undefined,
  };
}

/** Quick mode: CGPA before, this semester's GPA and the new CGPA as bars, then the remark. */
function comparisonSection(result: CgpaResult): ExportSection {
  const value = (id: string) => result.steps.find((s) => s.id === id)?.gpa ?? null;
  return {
    kind: "bars",
    title: "Comparison",
    bars: [
      { label: "CGPA Before", value: value("previous") },
      { label: "This Semester GPA", value: value("current") },
      { label: "New CGPA", value: result.steps.length === 2 ? result.cgpa : null, strong: true },
    ],
    footnote: result.cgpa === null ? undefined : cgpaRemark(result.cgpa),
  };
}

/** Notes under the semesters table: rounding margin, a semester that can't be right, left-out semesters. */
function semesterNotes(result: CgpaResult): string[] {
  const notes: string[] = [];
  if (result.input === "cgpa" && result.margin !== null) {
    notes.push(`GPAs are worked out from the CGPAs typed in, so each can be off by up to ${formatMargin(result.margin)}.`);
  }
  if (result.problem) notes.push(`${result.problem.label}: ${result.problem.message}`);
  const left = leftOutNote(result);
  if (left) notes.push(left);
  return notes;
}

/** The CGPA page's export, for whichever mode is on screen. Uses the CGPA page's data only. */
export function buildCgpaExport(data: AppData): ExportDoc {
  const result = cgpaResult(data.cgpa);
  const quick = result.mode === "quick";

  let changeStatTone: ExportTone = "blue";
  let changeNote = quick ? "Needs both rows" : "Needs two semesters";
  if (result.change !== null && result.before !== null) {
    changeStatTone = changeTone(result.change);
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
    { label: "Change", value: result.change === null ? "-" : formatChange(result.change), note: changeNote, tone: changeStatTone },
  ];

  const changeCell = (change: number | null): ExportCell =>
    change === null ? { text: "-", muted: true } : { text: formatChange(change), strong: true, tone: changeTone(change) };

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
                { text: "" },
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
          changeCell(s.change),
        ],
      }));
  if (total) rows.push(total);

  const tableNotes = quick
    ? result.steps.length === 1
      ? ["Only one row is filled in, so the CGPA is that row's value. Fill in both rows to see the new CGPA."]
      : []
    : semesterNotes(result);

  const sections: ExportSection[] = quick
    ? [detailsSection(result), comparisonSection(result)]
    : [
        {
          kind: "trend",
          title: "Trend",
          points: result.steps.map((s) => ({ label: s.short, gpa: s.gpa, cgpa: s.cgpa })),
        },
        detailsSection(result),
      ];

  return {
    title: "CGPA Result",
    tone: "violet",
    stats,
    tableTitle: quick ? "Calculation" : "Semesters",
    columns: quick
      ? [
          { label: "Entry", align: "left", width: 0.5 },
          { label: "Credit Hours", align: "center", width: 0.25 },
          { label: "CGPA / GPA", align: "right", width: 0.25 },
        ]
      : [
          { label: "#", align: "center", width: 0.07 },
          { label: "Semester", align: "left", width: 0.33 },
          { label: "Credits", align: "center", width: 0.14 },
          { label: "GPA", align: "center", width: 0.15 },
          { label: "CGPA", align: "center", width: 0.15 },
          { label: "Change", align: "right", width: 0.16 },
        ],
    rows,
    emptyText: "No semesters yet.",
    tableNotes,
    sections,
    ready: result.cgpa !== null,
    generatedAt: new Date(),
  };
}
