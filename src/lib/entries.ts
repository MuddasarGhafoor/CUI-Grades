import { SEMESTER_DEFAULT_NAME } from "./cgpa";
import { GPA_DEFAULT_NAME } from "./store";
import type { Course, GpaCourse, Mark, QuickCgpa, Semester } from "./types";

/**
 * Whether the student has typed anything into a row yet, or it is still as the page first showed
 * it. Rows not started hold nothing worth keeping when records are copied or replaced.
 */

/** A subject still with the name + gave it ("Subject 2"). */
export const DEFAULT_SUBJECT = /^subject \d+$/i;

const filled = (text: string) => text.trim() !== "";
const named = (name: string, fallback: string) => filled(name) && name.trim() !== fallback;

export function subjectStarted(course: Course): boolean {
  const marks = Object.values(course.marks).flat() as Mark[];
  return (
    !DEFAULT_SUBJECT.test(course.name.trim()) ||
    course.target !== null ||
    marks.some((mark) => filled(mark.obtained))
  );
}

export const gpaCourseStarted = (course: GpaCourse) => course.grade !== null || named(course.name, GPA_DEFAULT_NAME);

export const semesterStarted = (semester: Semester) =>
  named(semester.name, SEMESTER_DEFAULT_NAME) || [semester.credits, semester.gpa, semester.cgpa].some(filled);

export const quickStarted = (quick: QuickCgpa) => Object.values(quick).some(filled);
