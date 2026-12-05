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
 * The subject card. First row: the name, with Clear Marks and Delete Subject beside it.
 * Second row: theory and lab credits, then the total and the weight split worked out from them.
 */
export function SubjectHeader({ course, focusName = false }: SubjectHeaderProps) {
  const totalCredits = course.theoryCredits + course.labCredits;

  return (
    <section aria-label="Subject" className="card space-y-3 p-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1">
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
        <div className="flex gap-2">
          <ConfirmButton
            label="Clear Marks"
            confirmLabel="Clear?"
            variant="outline"
            onConfirm={() =>
              updateCourse(course.id, (c) => {
                c.marks = createCourseMarks();
              })
            }
          />
          <ConfirmButton
            label="Delete Subject"
            confirmLabel="Delete?"
            variant="danger"
            onConfirm={() => removeCourse(course.id)}
          />
        </div>
      </div>

      {/* Phones: theory and lab side by side, then total and weight. Wider screens: all four in one row. */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <CreditSelect
          label="Theory"
          className="w-full"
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
          className="w-full"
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

          {/* How much theory and lab count, from their credit hours: 3+1 → 75% / 25%. */}
          <div className="min-w-0 flex-1">
            <span className={LABEL}>Weight</span>
            <output aria-label="Theory and lab weight" className={`${READOUT} overflow-hidden whitespace-nowrap`}>
              {course.theoryCredits > 0 && (
                <span className="text-tone-blue">Theory {creditShare(course.theoryCredits, totalCredits)}%</span>
              )}
              {course.theoryCredits > 0 && course.labCredits > 0 && <span className="text-muted">·</span>}
              {course.labCredits > 0 && (
                <span className="text-tone-violet">Lab {creditShare(course.labCredits, totalCredits)}%</span>
              )}
            </output>
          </div>
        </div>
      </div>
    </section>
  );
}
