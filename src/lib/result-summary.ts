import type { GpaResult } from "./calc";
import { gpaPageResult } from "./gpa";
import type { AppData } from "./types";

/**
 * Everything the exported result card and print sheet show, worked out once.
 * Uses the GPA page's courses only; no other page's data goes into the export.
 */

export type ResultSubject = {
  id: string;
  name: string;
  credits: number;
  /** Percentage range of the grade, e.g. "75-79", or null without a grade. */
  range: string | null;
  letter: string | null;
  points: number | null;
};

export type ResultSummary = {
  subjects: ResultSubject[];
  semester: GpaResult;
  generatedAt: Date;
};

export function buildResultSummary(data: AppData): ResultSummary {
  const page = gpaPageResult(data.gpaCourses, data.settings.gradeScale);
  const subjects = page.rows.map(({ course, band, range }) => ({
    id: course.id,
    name: course.name,
    credits: course.credits,
    range,
    letter: band?.letter ?? null,
    points: band?.points ?? null,
  }));

  return {
    subjects,
    semester: page.gpa,
    generatedAt: new Date(),
  };
}

export function formatResultDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
