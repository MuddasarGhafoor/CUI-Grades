import { courseResult } from "./calc";
import { gpaPageResult } from "./gpa";
import { GPA_DEFAULT_NAME, GPA_MAX_CREDITS, GPA_MIN_CREDITS, createGpaCourse, updateData } from "./store";
import type { AppData } from "./types";

/**
 * Sending one page's results on to the next, when the student presses the Send button:
 *   Internal Marks → GPA: every subject becomes a GPA course with its name, credit hours
 *     (theory + lab) and grade. Only a finished subject (every mark in) brings a grade; the rest
 *     arrive with no grade, to pick on the GPA page.
 *   GPA → CGPA: the semester's GPA and the credit hours of its graded courses fill "this
 *     semester" in Quick mode; the student adds the CGPA so far there.
 * It is a one-time copy that replaces what was there. Afterwards each page is on its own again.
 */
export type SendFrom = "internal" | "gpa";

export const SEND: Record<SendFrom, { label: string; href: string; page: string; title: string }> = {
  internal: {
    label: "Send to GPA",
    href: "/gpa-calculator",
    page: "GPA",
    title: "Copy every subject's name, credit hours and grade to the GPA page",
  },
  gpa: {
    label: "Send to CGPA",
    href: "/cgpa-calculator",
    page: "CGPA",
    title: "Copy this semester's GPA and credit hours to the CGPA page",
  },
};

/** A subject still with the name + gave it ("Subject 2"). */
const DEFAULT_SUBJECT = /^subject \d+$/i;

/**
 * There is something worth sending. Internal Marks: a mark, a renamed subject, or more than one
 * subject. GPA: a semester GPA, so at least one course with a grade.
 */
export function canSend(from: SendFrom, data: AppData): boolean {
  const scale = data.settings.gradeScale;
  if (from === "internal") {
    return (
      data.courses.length > 1 ||
      data.courses.some((c) => !DEFAULT_SUBJECT.test(c.name.trim()) || courseResult(c, scale).started)
    );
  }
  return gpaPageResult(data.gpaCourses, scale).gpa.gpa !== null;
}

/** The page it goes to already holds something typed in, which sending would replace. */
export function sendWouldReplace(from: SendFrom, data: AppData): boolean {
  if (from === "internal") {
    return data.gpaCourses.some((c) => c.grade !== null || ![GPA_DEFAULT_NAME, ""].includes(c.name.trim()));
  }
  const { currentCredits, currentGpa } = data.cgpa.quick;
  return currentCredits.trim() !== "" || currentGpa.trim() !== "";
}

/** Copies the results to the next page (see the comment at the top). */
export function sendResults(from: SendFrom) {
  updateData((d) => {
    const scale = d.settings.gradeScale;
    if (from === "internal") {
      d.gpaCourses = d.courses.map((c) => {
        const result = courseResult(c, scale);
        const credits = Math.min(GPA_MAX_CREDITS, Math.max(GPA_MIN_CREDITS, c.theoryCredits + c.labCredits));
        const course = createGpaCourse(c.name.trim() || GPA_DEFAULT_NAME, credits);
        course.grade = result.complete ? (result.grade?.letter ?? null) : null;
        return course;
      });
      return;
    }
    const { gpa } = gpaPageResult(d.gpaCourses, scale);
    if (gpa.gpa === null) return;
    d.cgpa.mode = "quick";
    d.cgpa.quick.currentCredits = String(gpa.credits);
    d.cgpa.quick.currentGpa = gpa.gpa.toFixed(2);
  });
}
