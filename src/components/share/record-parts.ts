import { cgpaResult } from "@/lib/cgpa";
import { quickStarted, semesterStarted } from "@/lib/entries";
import { countOf, formatGpa } from "@/lib/format";
import { gpaPageResult } from "@/lib/gpa";
import { CUI_GRADE_SCALE } from "@/lib/grading";
import type { Records } from "@/lib/types";

export type RecordPart = {
  key: keyof Records;
  title: string;
  /** What it holds: "3 subjects", "6 GPA courses". */
  amount: string;
  /** The GPA or CGPA it works out to, when there is one: "3.45". */
  result: string | null;
};

/** The parts a set of records holds, described in words, in the order of the pages. */
export function recordParts({ courses, gpaCourses, cgpa }: Records): RecordPart[] {
  const parts: RecordPart[] = [];
  if (courses) parts.push({ key: "courses", title: "Internal Marks", amount: countOf(courses.length, "subject"), result: null });
  if (gpaCourses) {
    const { gpa } = gpaPageResult(gpaCourses, CUI_GRADE_SCALE).gpa;
    parts.push({
      key: "gpaCourses",
      title: "GPA",
      amount: countOf(gpaCourses.length, "GPA course"),
      result: gpa === null ? null : formatGpa(gpa),
    });
  }
  if (cgpa) {
    const filledIn = cgpa.semesters.filter(semesterStarted).length;
    const semesters = filledIn > 0 ? [countOf(filledIn, "semester")] : [];
    const quick = quickStarted(cgpa.quick) ? ["Quick mode numbers"] : [];
    const { cgpa: value } = cgpaResult(cgpa);
    parts.push({
      key: "cgpa",
      title: "CGPA",
      amount: [...semesters, ...quick].join(" and "),
      result: value === null ? null : formatGpa(value),
    });
  }
  return parts;
}
