import { parseNumber } from "./calc";
import { formatMarks } from "./format";
import type { CgpaData, CgpaMode } from "./types";

/**
 * CGPA page logic. Standalone: it reads only the CGPA page's own data.
 *
 * CGPA = Σ (credit hours × GPA) ÷ Σ credit hours.
 * Quick mode treats "before this semester" as one big block: its credit hours and its CGPA.
 */

export const MAX_GPA = 4;
/** Sanity limits, so a typo like 180 instead of 18 is caught. */
export const MAX_SEMESTER_CREDITS = 40;
export const MAX_TOTAL_CREDITS = 400;
/** Every new semester is just "Semester". The table's # column tells them apart. */
export const SEMESTER_DEFAULT_NAME = "Semester";

/** Plain-language problem with a GPA or CGPA box, or null when it is fine or still empty. */
export function gpaProblem(text: string): string | null {
  if (text.trim() === "") return null;
  const n = parseNumber(text);
  if (n === null) return "Not a number";
  if (n < 0 || n > MAX_GPA) return "Must be 0.00 to 4.00";
  return null;
}

/** Plain-language problem with a credit hours box, or null when it is fine or still empty. */
export function creditsProblem(text: string, max: number): string | null {
  if (text.trim() === "") return null;
  const n = parseNumber(text);
  if (n === null) return "Not a number";
  if (n <= 0) return "Must be above 0";
  if (n > max) return `Must be ${max} or less`;
  return null;
}

type Entry = {
  id: string;
  number: number | null;
  label: string;
  short: string;
  kind: "cgpa" | "gpa";
  creditsText: string;
  gpaText: string;
  maxCredits: number;
};

/** One block of credit hours with its GPA, and the CGPA right after it. */
export type CgpaStep = {
  id: string;
  /** Row number in semester-wise mode (1, 2, 3); null in quick mode. */
  number: number | null;
  /** "Before This Semester", "This Semester", or the semester's name ("Semester 3" when unnamed). */
  label: string;
  /** Short label for the chart's axis: "Before", "This Sem", "S3". */
  short: string;
  /** cgpa: the block before this semester (its value is a CGPA). gpa: one semester. */
  kind: "cgpa" | "gpa";
  credits: number;
  gpa: number;
  /** CGPA right after this step. */
  cgpa: number;
  /** This step's CGPA minus the one before it; null for the first step. */
  change: number | null;
};

export type CgpaResult = {
  mode: CgpaMode;
  /** Steps with both boxes valid, in order. */
  steps: CgpaStep[];
  cgpa: number | null;
  credits: number;
  /** CGPA before the last step, for the change figure. */
  before: number | null;
  change: number | null;
  changePercent: number | null;
  /** Rows or blocks counted (both boxes valid), and how many there are. */
  counted: number;
  total: number;
  /** The working with the student's own numbers: "(88 × 3.20 + 19 × 3.80) ÷ (88 + 19) = 3.31". */
  formula: string | null;
  /** Semester-wise mode with two or more semesters: highest and lowest semester GPA. */
  best: CgpaStep | null;
  lowest: CgpaStep | null;
};

function entriesFor(data: CgpaData): Entry[] {
  if (data.mode === "quick") {
    const q = data.quick;
    return [
      {
        id: "previous",
        number: null,
        label: "Before This Semester",
        short: "Before",
        kind: "cgpa",
        creditsText: q.previousCredits,
        gpaText: q.previousCgpa,
        maxCredits: MAX_TOTAL_CREDITS,
      },
      {
        id: "current",
        number: null,
        label: "This Semester",
        short: "This Sem",
        kind: "gpa",
        creditsText: q.currentCredits,
        gpaText: q.currentGpa,
        maxCredits: MAX_SEMESTER_CREDITS,
      },
    ];
  }
  return data.semesters.map((s, i) => {
    const name = s.name.trim();
    const number = i + 1;
    return {
      id: s.id,
      number,
      label: !name || name === SEMESTER_DEFAULT_NAME ? `Semester ${number}` : name,
      short: `S${number}`,
      kind: "gpa",
      creditsText: s.credits,
      gpaText: s.gpa,
      maxCredits: MAX_SEMESTER_CREDITS,
    };
  });
}

/** Credit hours and GPA of an entry when both boxes hold a valid value, else null. */
function readEntry(entry: Entry): { credits: number; gpa: number } | null {
  if (creditsProblem(entry.creditsText, entry.maxCredits) || gpaProblem(entry.gpaText)) return null;
  const credits = parseNumber(entry.creditsText);
  const gpa = parseNumber(entry.gpaText);
  return credits === null || gpa === null ? null : { credits, gpa };
}

export function cgpaResult(data: CgpaData): CgpaResult {
  const entries = entriesFor(data);
  const steps: CgpaStep[] = [];
  let weightedSum = 0;
  let credits = 0;

  for (const entry of entries) {
    const read = readEntry(entry);
    if (!read) continue;
    const before = credits > 0 ? weightedSum / credits : null;
    weightedSum += read.credits * read.gpa;
    credits += read.credits;
    const cgpa = weightedSum / credits;
    steps.push({
      id: entry.id,
      number: entry.number,
      label: entry.label,
      short: entry.short,
      kind: entry.kind,
      credits: read.credits,
      gpa: read.gpa,
      cgpa,
      change: before === null ? null : cgpa - before,
    });
  }

  const last = steps.at(-1) ?? null;
  const previous = steps.at(-2) ?? null;
  const change = last?.change ?? null;
  const before = previous?.cgpa ?? null;

  let formula: string | null = null;
  if (last) {
    const terms = steps.map((s) => `${formatMarks(s.credits)} × ${s.gpa.toFixed(2)}`);
    const hours = steps.map((s) => formatMarks(s.credits));
    const top = terms.length > 1 ? `(${terms.join(" + ")})` : terms[0];
    const bottom = hours.length > 1 ? `(${hours.join(" + ")})` : hours[0];
    formula = `${top} ÷ ${bottom} = ${last.cgpa.toFixed(2)}`;
  }

  const ranked = data.mode === "semesters" && steps.length >= 2 ? [...steps].sort((a, b) => b.gpa - a.gpa) : [];

  return {
    mode: data.mode,
    steps,
    cgpa: last?.cgpa ?? null,
    credits,
    before,
    change,
    changePercent: change !== null && before !== null && before > 0 ? (change / before) * 100 : null,
    counted: steps.length,
    total: entries.length,
    formula,
    best: ranked[0] ?? null,
    lowest: ranked.at(-1) ?? null,
  };
}

/** Changes smaller than half a hundredth show as 0.00, so they count as "no change". */
export const isFlat = (change: number) => Math.abs(change) < 0.005;

/** "+0.12" / "-0.08" / "0.00". */
export function formatChange(change: number): string {
  if (isFlat(change)) return "0.00";
  return `${change > 0 ? "+" : "-"}${Math.abs(change).toFixed(2)}`;
}

/** "+3.4%" / "-1.2%". */
export function formatChangePercent(percent: number): string {
  if (Math.abs(percent) < 0.05) return "0.0%";
  return `${percent > 0 ? "+" : "-"}${Math.abs(percent).toFixed(1)}%`;
}

/** A short, encouraging line about where a CGPA stands. */
export function cgpaRemark(cgpa: number): string {
  if (cgpa >= 3.66) return "Excellent. You are in the top grade range, keep it steady.";
  if (cgpa >= 3.0) return "Good work. A strong semester or two can take you past 3.66.";
  if (cgpa >= 2.5) return "Fair. Doing well in high credit courses lifts it the fastest.";
  if (cgpa >= 2.0) return "Below average. Plan your next semester carefully to pull it up.";
  return "Low. Talk to your advisor about a plan to bring it above 2.00.";
}
