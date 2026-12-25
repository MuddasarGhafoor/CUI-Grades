import type { ListKey, SingleKey } from "./assessments";
import type { GradeBand } from "./grading";

/** Kept as strings so inputs can hold partial text like "" or "7." while typing. */
export type Mark = {
  obtained: string;
  total: string;
};

export type CourseMarks = Record<ListKey, Mark[]> & Record<SingleKey, Mark>;

export type Course = {
  id: string;
  name: string;
  theoryCredits: number;
  labCredits: number;
  marks: CourseMarks;
  /**
   * Letter picked in Target Grade, or null when none was picked (the best grade still possible is
   * shown). Kept per subject; "Send to GPA" sends it for subjects still missing marks.
   */
  target: string | null;
};

/** A course on the GPA page. Only the GPA page edits these; Internal Marks can replace them all with "Send to GPA". */
export type GpaCourse = {
  id: string;
  name: string;
  /** 1 to 7 (see GPA_MAX_CREDITS). */
  credits: number;
  /** Letter grade picked from the CUI scale, or null when not chosen yet. */
  grade: string | null;
};

/**
 * One semester in the CGPA page's semester-wise mode. Kept as strings so boxes can hold partial text.
 * A student types either the semester's GPA or the CGPA after it (see SemesterInput); each is kept,
 * so switching back and forth never loses what was typed.
 */
export type Semester = {
  id: string;
  name: string;
  credits: string;
  gpa: string;
  /** The CGPA right after this semester, as the portal shows it. */
  cgpa: string;
};

/**
 * What the student knows for each semester. gpa: the semester's own GPA (the CGPA is worked out).
 * cgpa: the CGPA after each semester, as the portal lists it (each semester's GPA is worked out).
 */
export type SemesterInput = "gpa" | "cgpa";

/** quick: CGPA so far plus this semester. semesters: every semester one by one. */
export type CgpaMode = "quick" | "semesters";

/** The four boxes of the CGPA page's quick mode. */
export type QuickCgpa = {
  previousCredits: string;
  previousCgpa: string;
  currentCredits: string;
  currentGpa: string;
};

/** Everything the CGPA page keeps. Only the CGPA page edits this; the GPA page can fill Quick mode's semester with "Send to CGPA". */
export type CgpaData = {
  mode: CgpaMode;
  quick: QuickCgpa;
  semesters: Semester[];
  semesterInput: SemesterInput;
};

/** Records copied from one browser to another with a share link. A part that isn't shared is left out. */
export type Records = { courses?: Course[]; gpaCourses?: GpaCourse[]; cgpa?: CgpaData };

export type Settings = {
  gradeScale: GradeBand[];
  /** Internal Marks: the Target Grade section is open. Closed at first, then kept as the student last left it. */
  targetOpen: boolean;
};

export type AppData = {
  version: 1;
  courses: Course[];
  activeCourseId: string | null;
  /** Courses on the GPA page. */
  gpaCourses: GpaCourse[];
  /** The CGPA page's data. */
  cgpa: CgpaData;
  settings: Settings;
};
