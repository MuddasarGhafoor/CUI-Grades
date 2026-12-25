import { gpaCourseStarted, quickStarted, semesterStarted, subjectStarted } from "./entries";
import { SHARE } from "./nav";
import { readRecords, updateData } from "./store";
import type { AppData, CgpaData, CourseMarks, Mark, Records } from "./types";

/**
 * Sharing records with another device, browser or account, with no server or account behind it.
 * The records are packed into the link itself:
 *   records → JSON (the shape they are saved in) → compressed → text that is safe in a link
 * They go after the "#", the part of a link browsers keep to themselves and never send to the
 * website. It is a copy: later changes need a new link.
 */

/** Far more than any real set of records. Stops a made-up link from unpacking into something huge. */
const MAX_TEXT = 500_000;

/* ---------- what there is to share ---------- */

/** Everything the student has typed in, leaving out rows not started and parts with nothing in them. */
export function recordsIn(data: AppData): Records {
  const courses = data.courses.filter(subjectStarted);
  const gpaCourses = data.gpaCourses.filter(gpaCourseStarted);
  const semesters = data.cgpa.semesters.filter(semesterStarted);
  return {
    courses: courses.length > 0 ? courses : undefined,
    gpaCourses: gpaCourses.length > 0 ? gpaCourses : undefined,
    cgpa: semesters.length > 0 || quickStarted(data.cgpa.quick) ? { ...data.cgpa, semesters } : undefined,
  };
}

export const hasRecords = (records: Records) => Boolean(records.courses || records.gpaCourses || records.cgpa);

/* ---------- making and opening links ---------- */

const markText = (mark: Mark) => `${mark.obtained}/${mark.total}`;

function readMarkText(text: unknown): unknown {
  if (typeof text !== "string") return undefined;
  const slash = text.lastIndexOf("/");
  return { obtained: text.slice(0, slash), total: text.slice(slash + 1) };
}

/** Marks as "8/10", which keeps the link (and its QR code) small. A lab with no credit hours is left out. */
function packMarks(marks: CourseMarks, hasLab: boolean) {
  return Object.fromEntries(
    Object.entries(marks)
      .filter(([key]) => hasLab || !key.startsWith("lab"))
      .map(([key, value]) => [key, Array.isArray(value) ? value.map(markText) : markText(value)]),
  );
}

function unpackMarks(marks: unknown): unknown {
  if (typeof marks !== "object" || marks === null) return undefined;
  return Object.fromEntries(
    Object.entries(marks).map(([key, value]) => [key, Array.isArray(value) ? value.map(readMarkText) : readMarkText(value)]),
  );
}

/** Ids only mean something in the browser that made them. The one opening the link gives its own. */
const withoutIds = (key: string, value: unknown) => (key === "id" ? undefined : value);

export async function makeLink(records: Records): Promise<string> {
  const text = JSON.stringify(
    {
      ...records,
      version: 1,
      courses: records.courses?.map((c) => ({ ...c, marks: packMarks(c.marks, c.labCredits > 0) })),
    },
    withoutIds,
  );
  const packed = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(packed).arrayBuffer());
  const base64 = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
  const code = base64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  // Ends in ".1" because chat apps can drop a "-" or "_" at the very end of a link.
  return `${window.location.origin}${SHARE.href}#${code}.1`;
}

async function unpackText(code: string): Promise<string> {
  const bytes = Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    text += decoder.decode(value, { stream: true });
    if (text.length > MAX_TEXT) {
      await reader.cancel();
      throw new Error("Too much data in the link");
    }
  }
}

/** The records in a link's "#" part, or null when it has none or can't be read (cut short, say). */
export async function openLink(hash: string): Promise<Records | null> {
  const code = /^#([\w-]+)/.exec(hash)?.[1];
  if (!code) return null;
  try {
    const raw = JSON.parse(await unpackText(code), withoutIds);
    if (Array.isArray(raw?.courses)) {
      for (const course of raw.courses) if (course) course.marks = unpackMarks(course.marks);
    }
    const records = readRecords(raw);
    return records && hasRecords(records) ? records : null;
  } catch {
    return null;
  }
}

/** From an opened link back to the plain Share page. Browsers say nothing when an address is swapped, so this does. */
export function leaveLink() {
  window.history.replaceState(null, "", SHARE.href);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/* ---------- saving what a link brought ---------- */

/**
 * Semesters follow the ones already there. Quick mode has room for one set of numbers, so the
 * student's own stay. The page then opens on the mode the link's records went into.
 */
function joinCgpa(mine: CgpaData, theirs: CgpaData): CgpaData {
  const own = mine.semesters.filter(semesterStarted);
  const added = theirs.semesters.filter(semesterStarted);
  const semesters = [...own, ...added];
  const quickAdded = quickStarted(theirs.quick) && !quickStarted(mine.quick);
  const gotSomething = theirs.mode === "quick" ? quickAdded : added.length > 0;
  return {
    mode: gotSomething ? theirs.mode : mine.mode,
    quick: quickAdded ? theirs.quick : mine.quick,
    semesters: semesters.length > 0 ? semesters : mine.semesters,
    semesterInput: own.length > 0 ? mine.semesterInput : theirs.semesterInput,
  };
}

/**
 * Saves the records from a link. add: next to what is already here. replace: instead of it.
 * Either way only the parts in the link are touched, so a link with just the GPA leaves subjects alone.
 */
export function saveRecords({ courses, gpaCourses, cgpa }: Records, how: "add" | "replace") {
  updateData((d) => {
    const mine = how === "add" ? recordsIn(d) : {};
    if (courses) {
      d.courses = [...(mine.courses ?? []), ...courses];
      d.activeCourseId = courses[0].id;
    }
    if (gpaCourses) d.gpaCourses = [...(mine.gpaCourses ?? []), ...gpaCourses];
    if (cgpa) d.cgpa = mine.cgpa ? joinCgpa(mine.cgpa, cgpa) : cgpa;
  });
}
