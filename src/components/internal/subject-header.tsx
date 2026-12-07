"use client";

import { ConfirmButton } from "@/components/ui/confirm-button";
import { CreditSelect } from "@/components/ui/credit-select";
import { MAX_LAB_CREDITS, MAX_THEORY_CREDITS } from "@/lib/assessments";
import { creditShare } from "@/lib/calc";
import { formatCredits } from "@/lib/format";
import { createCourseMarks, removeCourse, updateCourse } from "@/lib/store";
import type { Course } from "@/lib/types";

const LABEL = "mb-1 block text-xs font-medium text-muted";
const READOUT = "flex h-8 items-center gap-2 rounded-lg border border-line bg-surface-2/50 px-3 text-[13px] font-semibold tabular-nums";

type SubjectHeaderProps = {
  course: Course;
  /** Just added with +: focus the name and select it, so typing replaces "Subject 2". */
  focusName?: boolean;
};

/**
 * The subject card, on one row on wide screens: name, theory and lab credits, the total and the
 * weight split worked out from them, then Clear and Delete.
 * Narrower screens: name with Clear and Delete, and the credits on the row under it.
 */
export function SubjectHeader({ course, focusName = false }: SubjectHeaderProps) {
  const totalCredits = course.theoryCredits + course.labCredits;
  const theoryShare = creditShare(course.theoryCredits, totalCredits);
  const labShare = creditShare(course.labCredits, totalCredits);
  const weightText = [
    course.theoryCredits > 0 ? `Theory ${theoryShare}%` : null,
    course.labCredits > 0 ? `Lab ${labShare}%` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section aria-label="Subject" className="card flex flex-wrap items-end gap-3 p-3">
      <div className="min-w-0 flex-1 basis-40">
        <label htmlFor="subject-name" className={LABEL}>
          Subject Name
        </label>
        <input
          id="subject-name"
          autoComplete="off"
          autoFocus={focusName}
          onFocus={(e) => {
            if (focusName) e.currentTarget.select();
          }}
          value={course.name}
          onChange={(e) => {
            const name = e.target.value;
            updateCourse(course.id, (c) => {
              c.name = name;
            });
          }}
          onBlur={(e) => {
            if (e.target.value.trim()) return;
            updateCourse(course.id, (c) => {
              c.name = "Untitled Subject";
            });
          }}
          className="field w-full font-semibold"
        />
      </div>

      {/*
        Credits. Wide screens: in the same row as the name. Narrower: a full row under it
        (phones: theory and lab side by side, then total and weight).
      */}
      <div className="order-last grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:order-none lg:flex lg:w-auto">
        <CreditSelect
          label="Theory"
          className="w-full lg:w-28"
          value={course.theoryCredits}
          max={MAX_THEORY_CREDITS}
          disableZero={course.labCredits === 0}
          onChange={(v) =>
            updateCourse(course.id, (c) => {
              c.theoryCredits = v;
            })
          }
        />
        <CreditSelect
          label="Lab"
          className="w-full lg:w-28"
          value={course.labCredits}
          max={MAX_LAB_CREDITS}
          disableZero={course.theoryCredits === 0}
          onChange={(v) =>
            updateCourse(course.id, (c) => {
              c.labCredits = v;
            })
          }
        />

        {/* Phones: the total takes only the room it needs, so the weight beside it has room to show in full. */}
        <div className="col-span-2 flex gap-3 sm:contents">
          {/* Worked out from the two dropdowns, so it is read-only. */}
          <div className="shrink-0">
            <span className={LABEL}>Total</span>
            <output aria-label="Total credit hours" className={READOUT}>
              {formatCredits(totalCredits)}
            </output>
          </div>

          {/* How much theory (T) and lab (L) count, from their credit hours: 3+1 → T 75%, L 25%. */}
          <div className="min-w-0 flex-1 lg:flex-none">
            <span className={LABEL}>Weight</span>
            <output
              aria-label={`Weight: ${weightText}`}
              title={weightText}
              className={`${READOUT} overflow-hidden whitespace-nowrap`}
            >
              {course.theoryCredits > 0 && <span className="text-tone-blue">T {theoryShare}%</span>}
              {course.theoryCredits > 0 && course.labCredits > 0 && <span className="text-muted">·</span>}
              {course.labCredits > 0 && <span className="text-tone-violet">L {labShare}%</span>}
            </output>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <ConfirmButton
          label="Clear"
          title="Start this subject's marks over, with the usual boxes and totals and no target grade"
          variant="outline"
          onConfirm={() =>
            updateCourse(course.id, (c) => {
              c.marks = createCourseMarks();
              c.target = null;
            })
          }
        />
        <ConfirmButton label="Delete" title="Delete this subject" variant="danger" onConfirm={() => removeCourse(course.id)} />
      </div>
    </section>
  );
}
