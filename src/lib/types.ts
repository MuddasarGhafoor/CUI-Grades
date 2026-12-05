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
  /** Letter grade set with the voice command "grade B plus". When set, it replaces the grade from marks. */
  manualGrade: string | null;
};

/** A course on the GPA page. The GPA page is standalone: no other page reads or writes these. */
export type GpaCourse = {
  id: string;
  name: string;
  /** 1 to 4. */
  credits: number;
  /** Letter grade picked from the CUI scale, or null when not chosen yet. */
  grade: string | null;
};

/** A finished semester on the CGPA page. */
export type Semester = {
  id: string;
  label: string;
  gpa: string;
  credits: string;
};

export type VoiceMode = "continuous" | "push-to-talk";

export type Settings = {
  gradeScale: GradeBand[];
  /** Count this semester (worked out from the Internal Marks subjects) in the CGPA. */
  includeCurrentSemester: boolean;
  voiceMode: VoiceMode;
  voiceLang: string;
};

export type AppData = {
  version: 1;
  courses: Course[];
  activeCourseId: string | null;
  /** Courses on the GPA page. */
  gpaCourses: GpaCourse[];
  semesters: Semester[];
  settings: Settings;
};
