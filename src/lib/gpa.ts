import { weightedGpa, type GpaResult } from "./calc";
import { bandForLetter, bandRanges, type GradeBand } from "./grading";

/** Top of the GPA scale, so a 4.00 fills its bar. */
const MAX_POINTS = 4;
import type { GpaCourse } from "./types";

/** One GPA page course with its grade worked out. */
export type GpaRow = {
  course: GpaCourse;
  band: GradeBand | null;
  /** Percentage range of the grade, e.g. "75-79". */
  range: string | null;
  /** The grade's GPA out of 4.00, as a percentage, for drawing a bar (A 4.00 → 100, B+ 3.33 → 83). */
  barPercent: number | null;
};

export type GpaPageResult = {
  rows: GpaRow[];
  gpa: GpaResult;
  /** Credit hours of every course, graded or not. */
  totalCredits: number;
};

/** Semester GPA for the GPA page: credit-weighted average of grade points, graded courses only. */
export function gpaPageResult(courses: GpaCourse[], scale: GradeBand[]): GpaPageResult {
  const ranges = bandRanges(scale);
  const rows = courses.map((course) => {
    const band = course.grade ? bandForLetter(course.grade, scale) : null;
    return {
      course,
      band,
      range: band ? ranges[band.letter] ?? null : null,
      barPercent: band ? (band.points / MAX_POINTS) * 100 : null,
    };
  });

  const gpa = weightedGpa(rows.map((r) => ({ credits: r.course.credits, points: r.band?.points ?? null })));
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);

  return { rows, gpa, totalCredits };
}
