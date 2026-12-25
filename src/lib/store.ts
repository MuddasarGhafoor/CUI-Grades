import { useSyncExternalStore } from "react";
import {
  ALL_COMPONENTS,
  COMPONENT_BY_KEY,
  MAX_BOXES,
  MAX_LAB_CREDITS,
  MAX_THEORY_CREDITS,
  minBoxes,
  type ComponentDef,
  type ListKey,
} from "./assessments";
import { SEMESTER_DEFAULT_NAME } from "./cgpa";
import { CUI_GRADE_SCALE, type GradeBand } from "./grading";
import type {
  AppData,
  CgpaData,
  CgpaMode,
  Course,
  CourseMarks,
  GpaCourse,
  Mark,
  QuickCgpa,
  Records,
  Semester,
  SemesterInput,
  Settings,
} from "./types";

/**
 * All app data lives in one localStorage entry. Components read it with useAppData()
 * and change it with updateData(), which saves and re-renders every reader.
 * Other tabs stay in sync through the "storage" event.
 */

const STORAGE_KEY = "cui-grades:data";
const DATA_VERSION = 1;

/* ---------- factories ---------- */

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createMark(def: ComponentDef): Mark {
  return { obtained: "", total: String(def.defaultTotal) };
}

/** Pre-filled marks: 4 quizzes, 4 assignments and 4 lab assignments, every total set. */
export function createCourseMarks(): CourseMarks {
  const marks = {} as Record<string, Mark | Mark[]>;
  for (const def of ALL_COMPONENTS) {
    marks[def.key] =
      def.kind === "list"
        ? Array.from({ length: def.defaultCount }, () => createMark(def))
        : createMark(def);
  }
  return marks as CourseMarks;
}

export function createCourse(name: string, theoryCredits = 3, labCredits = 0): Course {
  return {
    id: newId(),
    name,
    theoryCredits,
    labCredits,
    marks: createCourseMarks(),
    target: null,
  };
}

/** The third subject is "Subject 3", or the next number up if a subject already has that name. */
export function nextSubjectName(courses: Course[]): string {
  const taken = new Set(courses.map((c) => c.name.trim().toLowerCase()));
  let n = courses.length + 1;
  while (taken.has(`subject ${n}`)) n++;
  return `Subject ${n}`;
}

/** The Internal Marks page is never empty: it starts with one 3-credit subject, ready to fill in. */
export function defaultCourses(): Course[] {
  return [createCourse(nextSubjectName([]))];
}

export const GPA_DEFAULT_COURSES = 6;
export const GPA_DEFAULT_CREDITS = 3;
export const GPA_MIN_CREDITS = 1;
/** Up to 7, so a subject sent from Internal Marks (up to 4 theory + 3 lab) keeps its credit hours. */
export const GPA_MAX_CREDITS = 7;
/** Every new GPA course is just "Course". The table's # column tells them apart. */
export const GPA_DEFAULT_NAME = "Course";

export function createGpaCourse(name = GPA_DEFAULT_NAME, credits = GPA_DEFAULT_CREDITS): GpaCourse {
  return { id: newId(), name, credits, grade: null };
}

/** The GPA page starts with six 3-credit courses, ready to pick grades for. */
export function defaultGpaCourses(): GpaCourse[] {
  return Array.from({ length: GPA_DEFAULT_COURSES }, () => createGpaCourse());
}

/** Semester-wise mode starts with two empty rows. */
export const CGPA_DEFAULT_SEMESTERS = 2;

export function createSemester(name = SEMESTER_DEFAULT_NAME): Semester {
  return { id: newId(), name, credits: "", gpa: "", cgpa: "" };
}

export function defaultSemesters(): Semester[] {
  return Array.from({ length: CGPA_DEFAULT_SEMESTERS }, () => createSemester());
}

export function defaultQuickCgpa(): QuickCgpa {
  return { previousCredits: "", previousCgpa: "", currentCredits: "", currentGpa: "" };
}

export function defaultCgpaData(): CgpaData {
  return { mode: "quick", quick: defaultQuickCgpa(), semesters: defaultSemesters(), semesterInput: "cgpa" };
}

export function defaultSettings(): Settings {
  return {
    gradeScale: CUI_GRADE_SCALE.map((band) => ({ ...band })),
    targetOpen: false,
  };
}

export function defaultData(): AppData {
  const courses = defaultCourses();
  return {
    version: DATA_VERSION,
    courses,
    activeCourseId: courses[0].id,
    gpaCourses: defaultGpaCourses(),
    cgpa: defaultCgpaData(),
    settings: defaultSettings(),
  };
}

/* ---------- loading saved data safely ---------- */

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const asString = (v: unknown, fallback = ""): string =>
  typeof v === "string" ? v : typeof v === "number" ? String(v) : fallback;

function normalizeMark(raw: unknown, def: ComponentDef): Mark {
  if (!isObject(raw)) return createMark(def);
  return {
    obtained: asString(raw.obtained),
    total: asString(raw.total, String(def.defaultTotal)),
  };
}

function normalizeCourse(raw: Record<string, unknown>): Course {
  const base = createCourse(asString(raw.name, "Untitled Subject"));
  const rawMarks = isObject(raw.marks) ? raw.marks : {};
  // Only today's assessments are read, so lab quizzes from older saves are dropped.
  const marks = {} as Record<string, Mark | Mark[]>;
  for (const def of ALL_COMPONENTS) {
    const value = rawMarks[def.key];
    // Lists hold 0 to MAX_BOXES (6) boxes. A list missing from the save starts as new.
    marks[def.key] =
      def.kind === "list"
        ? Array.isArray(value)
          ? value.slice(0, MAX_BOXES).map((m) => normalizeMark(m, def))
          : base.marks[def.key]
        : normalizeMark(value, def);
  }
  // Theory keeps at least one quiz or assignment, and the lab at least one assignment (see minBoxes).
  const lists = marks as Record<ListKey, Mark[]>;
  if (lists.assignments.length < minBoxes("assignments", lists as CourseMarks)) lists.assignments = base.marks.assignments;
  if (lists.labAssignments.length < minBoxes("labAssignments", lists as CourseMarks)) lists.labAssignments = base.marks.labAssignments;
  const credits = (v: unknown, max: number, fallback: number) =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : fallback;
  return {
    id: asString(raw.id) || base.id,
    name: base.name,
    theoryCredits: credits(raw.theoryCredits, MAX_THEORY_CREDITS, 3),
    labCredits: credits(raw.labCredits, MAX_LAB_CREDITS, 0),
    marks: marks as CourseMarks,
    // Saves from before targets were kept have none picked.
    target: typeof raw.target === "string" && raw.target ? raw.target : null,
  };
}

function normalizeGpaCourse(raw: Record<string, unknown>): GpaCourse {
  const credits = Number(raw.credits);
  return {
    id: asString(raw.id) || newId(),
    name: asString(raw.name, GPA_DEFAULT_NAME),
    credits:
      Number.isInteger(credits) && credits >= GPA_MIN_CREDITS && credits <= GPA_MAX_CREDITS
        ? credits
        : GPA_DEFAULT_CREDITS,
    grade: typeof raw.grade === "string" && raw.grade ? raw.grade : null,
  };
}

function normalizeScale(raw: unknown): GradeBand[] {
  if (!Array.isArray(raw)) return defaultSettings().gradeScale;
  const bands = raw.filter(isObject).flatMap((b) => {
    const points = Number(b.points);
    const min = Number(b.min);
    const letter = asString(b.letter).trim();
    return letter && Number.isFinite(points) && Number.isFinite(min) ? [{ letter, points, min }] : [];
  });
  return bands.length ? bands : defaultSettings().gradeScale;
}

function normalizeSemesters(raw: unknown): Semester[] {
  if (!Array.isArray(raw)) return defaultSemesters();
  const semesters = raw.filter(isObject).map((s) => ({
    id: asString(s.id) || newId(),
    // Older saves called the name "label".
    name: asString(s.name ?? s.label, SEMESTER_DEFAULT_NAME) || SEMESTER_DEFAULT_NAME,
    credits: asString(s.credits),
    gpa: asString(s.gpa),
    cgpa: asString(s.cgpa),
  }));
  return semesters.length ? semesters : defaultSemesters();
}

/**
 * The CGPA page's data. Saves from before the redesign kept a plain `semesters` list at the top
 * level; those semesters move into semester-wise mode so nobody loses what they typed.
 */
function normalizeCgpa(raw: Record<string, unknown>): CgpaData {
  if (!isObject(raw.cgpa)) {
    const old = Array.isArray(raw.semesters) && raw.semesters.length > 0;
    return { ...defaultCgpaData(), mode: old ? "semesters" : "quick", semesters: normalizeSemesters(raw.semesters) };
  }
  const cgpa = raw.cgpa;
  const quick: Record<string, unknown> = isObject(cgpa.quick) ? cgpa.quick : {};
  return {
    mode: cgpa.mode === "semesters" ? "semesters" : "quick",
    quick: {
      previousCredits: asString(quick.previousCredits),
      previousCgpa: asString(quick.previousCgpa),
      currentCredits: asString(quick.currentCredits),
      currentGpa: asString(quick.currentGpa),
    },
    semesters: normalizeSemesters(cgpa.semesters),
    // CGPA is the default: most students know the portal's CGPA list, not each semester's GPA.
    semesterInput: cgpa.semesterInput === "gpa" ? "gpa" : "cgpa",
  };
}

function normalize(raw: unknown): AppData {
  const base = defaultData();
  if (!isObject(raw) || raw.version !== DATA_VERSION) return base;

  const saved = Array.isArray(raw.courses) ? raw.courses.filter(isObject).map(normalizeCourse) : [];
  const courses = saved.length > 0 ? saved : defaultCourses();
  const gpaCourses = Array.isArray(raw.gpaCourses)
    ? raw.gpaCourses.filter(isObject).map(normalizeGpaCourse)
    : defaultGpaCourses();
  const settings: Record<string, unknown> = isObject(raw.settings) ? raw.settings : {};
  const activeId = asString(raw.activeCourseId);

  return {
    version: DATA_VERSION,
    courses,
    activeCourseId: courses.some((c) => c.id === activeId) ? activeId : (courses[0]?.id ?? null),
    gpaCourses,
    cgpa: normalizeCgpa(raw),
    settings: {
      gradeScale: normalizeScale(settings.gradeScale),
      // Closed until the student opens it; after that it stays as they left it.
      targetOpen: settings.targetOpen === true,
    },
  };
}

/** Records from a share link, checked and tidied exactly like saved data. Null when they can't be read. */
export function readRecords(raw: unknown): Records | null {
  if (!isObject(raw) || raw.version !== DATA_VERSION) return null;
  const list = (value: unknown) => (Array.isArray(value) ? value.filter(isObject) : []);
  const courses = list(raw.courses).map(normalizeCourse);
  const gpaCourses = list(raw.gpaCourses).map(normalizeGpaCourse);
  return {
    courses: courses.length > 0 ? courses : undefined,
    gpaCourses: gpaCourses.length > 0 ? gpaCourses : undefined,
    cgpa: isObject(raw.cgpa) ? normalizeCgpa(raw) : undefined,
  };
}

/* ---------- the store ---------- */

let cache: AppData | null = null;
const listeners = new Set<() => void>();
const SERVER_SNAPSHOT = defaultData();

function load(): AppData {
  if (cache) return cache;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    cache = saved ? normalize(JSON.parse(saved)) : defaultData();
  } catch {
    cache = defaultData();
  }
  return cache;
}

function save(data: AppData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked. Data still works for this visit.
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  cache = null;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function getData(): AppData {
  return load();
}

/** Change data with plain mutations on a copy, e.g. updateData(d => { d.courses.push(c) }). */
export function updateData(mutate: (draft: AppData) => void) {
  const draft = structuredClone(load());
  mutate(draft);
  cache = draft;
  save(draft);
  emit();
}

export function replaceData(next: unknown) {
  cache = normalize(next);
  save(cache);
  emit();
}

export function resetData() {
  replaceData(defaultData());
}

/** Read app data in a client component. Renders defaults on the server, saved data in the browser. */
export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, load, () => SERVER_SNAPSHOT);
}

/* ---------- common actions ---------- */

export function addCourse(name: string, theoryCredits = 3, labCredits = 0): Course {
  const course = createCourse(name, theoryCredits, labCredits);
  updateData((d) => {
    d.courses.push(course);
    d.activeCourseId = course.id;
  });
  return course;
}

/** Adds the next "Subject N" (3 theory credits) and opens it. */
export function addSubject(): Course {
  return addCourse(nextSubjectName(getData().courses));
}

/** Deleting the last subject leaves a fresh "Subject 1", so the page is never empty. */
export function removeCourse(id: string) {
  updateData((d) => {
    d.courses = d.courses.filter((c) => c.id !== id);
    if (d.courses.length === 0) d.courses = defaultCourses();
    if (!d.courses.some((c) => c.id === d.activeCourseId)) d.activeCourseId = d.courses[0].id;
  });
}

export function setActiveCourse(id: string) {
  updateData((d) => {
    if (d.courses.some((c) => c.id === id)) d.activeCourseId = id;
  });
}

/** Puts a subject at a new place in the row of tabs (0 is first). The others close up around it. */
export function moveCourse(id: string, index: number) {
  updateData((d) => {
    const from = d.courses.findIndex((c) => c.id === id);
    if (from === -1) return;
    const [course] = d.courses.splice(from, 1);
    d.courses.splice(index, 0, course);
  });
}

export function updateCourse(id: string, mutate: (course: Course) => void) {
  updateData((d) => {
    const course = d.courses.find((c) => c.id === id);
    if (course) mutate(course);
  });
}

/** One more quiz or assignment box, out of the same total as the last one. Up to MAX_BOXES. */
export function addBox(courseId: string, key: ListKey) {
  updateCourse(courseId, (c) => {
    const list = c.marks[key];
    if (list.length >= MAX_BOXES) return;
    const def = COMPONENT_BY_KEY[key];
    list.push({ obtained: "", total: list.at(-1)?.total ?? String(def.defaultTotal) });
  });
}

/** Removes the last quiz or assignment box, mark and all. Never below minBoxes. */
export function removeBox(courseId: string, key: ListKey) {
  updateCourse(courseId, (c) => {
    if (c.marks[key].length > minBoxes(key, c.marks)) c.marks[key].pop();
  });
}

/** Opens or closes the Target Grade section; it stays that way on the next visit. */
export function setTargetOpen(open: boolean) {
  updateData((d) => {
    d.settings.targetOpen = open;
  });
}

export function addGpaCourse() {
  updateData((d) => {
    d.gpaCourses.push(createGpaCourse());
  });
}

export function updateGpaCourse(id: string, mutate: (course: GpaCourse) => void) {
  updateData((d) => {
    const course = d.gpaCourses.find((c) => c.id === id);
    if (course) mutate(course);
  });
}

export function removeGpaCourse(id: string) {
  updateData((d) => {
    d.gpaCourses = d.gpaCourses.filter((c) => c.id !== id);
  });
}

/** Back to the starting six 3-credit courses with no grades. Touches the GPA page only. */
export function resetGpaCourses() {
  updateData((d) => {
    d.gpaCourses = defaultGpaCourses();
  });
}

/* ---------- CGPA page (standalone: touches only d.cgpa) ---------- */

export function setCgpaMode(mode: CgpaMode) {
  updateData((d) => {
    d.cgpa.mode = mode;
  });
}

/** Semester-wise mode: type each semester's GPA, or the CGPA after it. */
export function setSemesterInput(input: SemesterInput) {
  updateData((d) => {
    d.cgpa.semesterInput = input;
  });
}

export function updateQuickCgpa(field: keyof QuickCgpa, value: string) {
  updateData((d) => {
    d.cgpa.quick[field] = value;
  });
}

export function addSemester() {
  updateData((d) => {
    d.cgpa.semesters.push(createSemester());
  });
}

export function updateSemester(id: string, mutate: (semester: Semester) => void) {
  updateData((d) => {
    const semester = d.cgpa.semesters.find((s) => s.id === id);
    if (semester) mutate(semester);
  });
}

export function removeSemester(id: string) {
  updateData((d) => {
    d.cgpa.semesters = d.cgpa.semesters.filter((s) => s.id !== id);
  });
}

/** Empties the mode on screen only: quick boxes, or back to two empty semesters. The other mode keeps its data. */
export function resetCgpa(mode: CgpaMode) {
  updateData((d) => {
    if (mode === "quick") d.cgpa.quick = defaultQuickCgpa();
    else d.cgpa.semesters = defaultSemesters();
  });
}
