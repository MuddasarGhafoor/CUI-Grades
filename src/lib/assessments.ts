import type { CourseMarks } from "./types";

/**
 * How a CUI course is assessed. Weights are percentages of that part (theory or lab).
 *   Theory: quizzes 15, assignments 10, midterm 25, final 50
 *   Lab:    lab assignments 25, lab midterm 25, lab final 50
 * Theory quizzes and assignments share 25 (see componentWeight): with no boxes of one, the other
 * counts the full 25. Labs have no quizzes, so lab assignments always count the full 25.
 * Internal (sessional) marks are everything except the final, so 50 per part.
 * Default totals and counts are pre-filled so students only type what they obtained.
 */

export type Part = "theory" | "lab";
export type ListKey = "quizzes" | "assignments" | "labAssignments";
export type SingleKey = "mid" | "final" | "labMid" | "labFinal";
export type ComponentKey = ListKey | SingleKey;

type BaseDef = {
  part: Part;
  label: string;
  /** Name of one entry, used in buttons and labels: "Add quiz". */
  singular: string;
  /** Lists: the weight when the part has both quizzes and assignments (see componentWeight). */
  weight: number;
  defaultTotal: number;
  /** Counts toward internal (sessional) marks. Finals do not. */
  internal: boolean;
};

/** Boxes a new subject starts with. Students change it with + and −, from 0 up to MAX_BOXES. */
export type ListDef = BaseDef & { key: ListKey; kind: "list"; defaultCount: number };
export type SingleDef = BaseDef & { key: SingleKey; kind: "single" };
export type ComponentDef = ListDef | SingleDef;

export const THEORY_COMPONENTS: ComponentDef[] = [
  { key: "quizzes", kind: "list", part: "theory", label: "Quizzes", singular: "quiz", weight: 15, defaultTotal: 10, defaultCount: 4, internal: true },
  { key: "assignments", kind: "list", part: "theory", label: "Assignments", singular: "assignment", weight: 10, defaultTotal: 10, defaultCount: 4, internal: true },
  { key: "mid", kind: "single", part: "theory", label: "Midterm", singular: "midterm", weight: 25, defaultTotal: 25, internal: true },
  { key: "final", kind: "single", part: "theory", label: "Final Exam", singular: "final exam", weight: 50, defaultTotal: 50, internal: false },
];

export const LAB_COMPONENTS: ComponentDef[] = [
  { key: "labAssignments", kind: "list", part: "lab", label: "Lab Assignments", singular: "lab assignment", weight: 25, defaultTotal: 10, defaultCount: 4, internal: true },
  { key: "labMid", kind: "single", part: "lab", label: "Lab Midterm", singular: "lab midterm", weight: 25, defaultTotal: 25, internal: true },
  { key: "labFinal", kind: "single", part: "lab", label: "Lab Final", singular: "lab final", weight: 50, defaultTotal: 50, internal: false },
];

export const ALL_COMPONENTS: ComponentDef[] = [...THEORY_COMPONENTS, ...LAB_COMPONENTS];

export const COMPONENT_BY_KEY = Object.fromEntries(
  ALL_COMPONENTS.map((def) => [def.key, def]),
) as Record<ComponentKey, ComponentDef>;

export const COMPONENTS_BY_PART: Record<Part, ComponentDef[]> = {
  theory: THEORY_COMPONENTS,
  lab: LAB_COMPONENTS,
};

/**
 * Label inside a Theory or Lab card, where "Lab" would only repeat the card title:
 * "Lab Assignments" → "Assignments", "Lab Final" → "Final Exam".
 */
export function rowLabel(def: ComponentDef): string {
  if (def.part !== "lab") return def.label;
  const label = def.label.replace(/^Lab /, "");
  return label === "Final" ? "Final Exam" : label;
}

/** Same idea for one entry: "lab assignment" → "assignment", "lab final" → "final exam". */
export function rowSingular(def: ComponentDef): string {
  if (def.part !== "lab") return def.singular;
  const singular = def.singular.replace(/^lab /, "");
  return singular === "final" ? "final exam" : singular;
}

/** Most boxes a list (quizzes or assignments) can have. */
export const MAX_BOXES = 6;

/** What quizzes and assignments share in theory, and what lab assignments count for. */
export const SESSIONAL_WEIGHT = 25;

/** Theory quizzes and assignments share the 25. Lab assignments have no partner. */
const PARTNER: Partial<Record<ListKey, ListKey>> = {
  quizzes: "assignments",
  assignments: "quizzes",
};

/** The list that shares the 25 with this one: quizzes ↔ assignments. None for lab assignments. */
export const partnerOf = (key: ListKey): ListKey | undefined => PARTNER[key];

function weightFor(def: ComponentDef, boxes: (key: ListKey) => number): number {
  if (def.kind === "single") return def.weight;
  if (boxes(def.key) === 0) return 0;
  const partner = PARTNER[def.key];
  return partner && boxes(partner) === 0 ? SESSIONAL_WEIGHT : def.weight;
}

/**
 * The weight an assessment counts for in this subject. Midterms, finals and lab assignments
 * never change. Theory quizzes and assignments share 25: 15 and 10 when both have boxes, all 25
 * to one when the other has none. A list can only reach 0 boxes while the other has some (see minBoxes).
 */
export function componentWeight(def: ComponentDef, marks: CourseMarks): number {
  return weightFor(def, (key) => marks[key].length);
}

/** Same, for a new subject's boxes. */
export function defaultWeight(def: ComponentDef): number {
  return weightFor(def, (key) => {
    const other = COMPONENT_BY_KEY[key];
    return other.kind === "list" ? other.defaultCount : 1;
  });
}

/**
 * Fewest boxes a list may have. Quizzes or assignments may go down to 0 while the other has some.
 * Lab assignments are the lab's whole 25, so they keep at least one box.
 */
export function minBoxes(key: ListKey, marks: CourseMarks): number {
  const partner = PARTNER[key];
  if (!partner) return 1;
  return marks[partner].length === 0 ? 1 : 0;
}

/** Internal marks per part are out of 50 (everything except the 50-mark final). */
export const INTERNAL_OUT_OF = 50;

export const MAX_THEORY_CREDITS = 4;
export const MAX_LAB_CREDITS = 3;
