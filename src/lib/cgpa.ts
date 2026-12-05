import { parseNumber } from "./calc";
import { formatMarks } from "./format";
import type { CgpaData, CgpaMode, SemesterInput } from "./types";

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
  /** The GPA typed in, or (when the student types CGPAs) the CGPA after this semester. */
  valueText: string;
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
  /**
   * Only when the student typed CGPAs: this GPA was worked out from two CGPAs that the portal
   * rounds to 2 decimals, so it can be off by up to this much. Null when the GPA was typed in.
   */
  margin: number | null;
};

export type CgpaResult = {
  mode: CgpaMode;
  /** What was typed for each semester. Quick mode always counts as "gpa". */
  input: SemesterInput;
  /** Steps that could be counted, in order. */
  steps: CgpaStep[];
  cgpa: number | null;
  credits: number;
  /** CGPA before the last step, for the change figure. */
  before: number | null;
  change: number | null;
  changePercent: number | null;
  /** Rows or blocks counted, and how many there are. */
  counted: number;
  total: number;
  /**
   * The working with the student's own numbers, one line per sum.
   * Typed GPAs: one line, "(88 × 3.20 + 19 × 3.80) ÷ (88 + 19) = 3.31".
   * Typed CGPAs: one line per semester, "Semester 2: (3.21 × 35 − 3.37 × 17) ÷ 18 = 3.06".
   */
  working: string[];
  /** Semester-wise mode with two or more semesters: highest and lowest semester GPA. */
  best: CgpaStep | null;
  lowest: CgpaStep | null;
  /** Typed CGPAs: the largest rounding margin among the worked-out GPAs. */
  margin: number | null;
  /** Typed CGPAs: a semester whose numbers can't be right. Counting stops there. */
  problem: { id: string; label: string; message: string } | null;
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
        valueText: q.previousCgpa,
        maxCredits: MAX_TOTAL_CREDITS,
      },
      {
        id: "current",
        number: null,
        label: "This Semester",
        short: "This Sem",
        kind: "gpa",
        creditsText: q.currentCredits,
        valueText: q.currentGpa,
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
      valueText: data.semesterInput === "cgpa" ? s.cgpa : s.gpa,
      maxCredits: MAX_SEMESTER_CREDITS,
    };
  });
}

/** Credit hours and the typed value of an entry when both boxes hold a valid value, else null. */
function readEntry(entry: Entry): { credits: number; value: number } | null {
  if (creditsProblem(entry.creditsText, entry.maxCredits) || gpaProblem(entry.valueText)) return null;
  const credits = parseNumber(entry.creditsText);
  const value = parseNumber(entry.valueText);
  return credits === null || value === null ? null : { credits, value };
}

const two = (n: number) => n.toFixed(2);

/** Typed GPAs: add up credit hours × GPA. Rows that aren't filled in are skipped. */
function fromGpas(entries: Entry[]) {
  const steps: CgpaStep[] = [];
  let weightedSum = 0;
  let credits = 0;
  for (const entry of entries) {
    const read = readEntry(entry);
    if (!read) continue;
    const before = credits > 0 ? weightedSum / credits : null;
    weightedSum += read.credits * read.value;
    credits += read.credits;
    const cgpa = weightedSum / credits;
    const { id, number, label, short, kind } = entry;
    steps.push({ id, number, label, short, kind, credits: read.credits, gpa: read.value, cgpa, change: before === null ? null : cgpa - before, margin: null });
  }

  const working: string[] = [];
  const last = steps.at(-1);
  if (last) {
    const terms = steps.map((s) => `${formatMarks(s.credits)} × ${two(s.gpa)}`);
    const hours = steps.map((s) => formatMarks(s.credits));
    const top = terms.length > 1 ? `(${terms.join(" + ")})` : terms[0];
    const bottom = hours.length > 1 ? `(${hours.join(" + ")})` : hours[0];
    working.push(`${top} ÷ ${bottom} = ${two(last.cgpa)}`);
  }
  return { steps, credits, working, problem: null };
}

/**
 * Typed CGPAs (the portal's list): each semester's GPA is what it took to move the CGPA.
 *   GPA = (CGPA after × all credit hours so far − CGPA before × credit hours before) ÷ this semester's credit hours
 * Each GPA needs the semester before it, so counting stops at the first row that isn't filled in.
 */
function fromCgpas(entries: Entry[]) {
  const steps: CgpaStep[] = [];
  const working: string[] = [];
  let problem: CgpaResult["problem"] = null;
  let credits = 0;
  let before: number | null = null;

  for (const entry of entries) {
    const read = readEntry(entry);
    if (!read) break;
    const total = credits + read.credits;
    const raw = before === null ? read.value : (read.value * total - before * credits) / read.credits;
    // Both CGPAs can be off by up to 0.005 from rounding, and the sum magnifies that.
    const margin = (0.005 * (total + credits)) / read.credits;
    if (raw < -margin || raw > MAX_GPA + margin) {
      problem = {
        id: entry.id,
        label: entry.label,
        message: `The GPA works out to ${two(raw)}, which isn't possible. Check this CGPA, and the credit hours of this and earlier semesters.`,
      };
      break;
    }
    const gpa = Math.min(MAX_GPA, Math.max(0, raw));
    const { id, number, label, short, kind } = entry;
    steps.push({ id, number, label, short, kind, credits: read.credits, gpa, cgpa: read.value, change: before === null ? null : read.value - before, margin });
    working.push(
      before === null
        ? `${label}: first semester, so GPA = CGPA = ${two(gpa)}`
        : `${label}: (${two(read.value)} × ${formatMarks(total)} − ${two(before)} × ${formatMarks(credits)}) ÷ ${formatMarks(read.credits)} = ${two(gpa)}`,
    );
    credits = total;
    before = read.value;
  }
  return { steps, credits, working, problem };
}

export function cgpaResult(data: CgpaData): CgpaResult {
  const input: SemesterInput = data.mode === "semesters" ? data.semesterInput : "gpa";
  const entries = entriesFor(data);
  const { steps, credits, working, problem } = input === "cgpa" ? fromCgpas(entries) : fromGpas(entries);

  const last = steps.at(-1) ?? null;
  const previous = steps.at(-2) ?? null;
  const change = last?.change ?? null;
  const before = previous?.cgpa ?? null;
  const ranked = data.mode === "semesters" && steps.length >= 2 ? [...steps].sort((a, b) => b.gpa - a.gpa) : [];
  const margins = steps.flatMap((s) => (s.margin === null ? [] : [s.margin]));

  return {
    mode: data.mode,
    input,
    steps,
    cgpa: last?.cgpa ?? null,
    credits,
    before,
    change,
    changePercent: change !== null && before !== null && before > 0 ? (change / before) * 100 : null,
    counted: steps.length,
    total: entries.length,
    working,
    best: ranked[0] ?? null,
    lowest: ranked.at(-1) ?? null,
    margin: margins.length ? Math.max(...margins) : null,
    problem,
  };
}

/** The rule for typed GPAs, in words. */
export const CGPA_RULE = "CGPA = (credit hours × GPA, added up) ÷ (all credit hours)";

/** The rule for typed CGPAs (the portal's list), in words. */
export const GPA_FROM_CGPA_RULE =
  "GPA = (CGPA after × credit hours so far − CGPA before × credit hours before) ÷ this semester's credit hours";

/** Why some semesters aren't counted, in words that fit how they were typed. Null when all are. */
export function leftOutNote(result: CgpaResult): string | null {
  const left = result.total - result.counted;
  if (left <= 0) return null;
  const semesters = `${left} ${left === 1 ? "semester is" : "semesters are"} left out`;
  if (result.input === "gpa") return `${semesters} until both boxes are filled in correctly.`;
  if (result.problem) return `${semesters}: counting stops at the semester whose numbers don't add up.`;
  return `${semesters}. Each semester's GPA needs the one before it, so they count from the top down.`;
}

/** "±0.03": a rounding margin, rounded up to the next hundredth so it never understates. */
export function formatMargin(margin: number): string {
  return `±${(Math.ceil(margin * 100 - 1e-9) / 100).toFixed(2)}`;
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
