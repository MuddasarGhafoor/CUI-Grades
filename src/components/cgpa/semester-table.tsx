"use client";

import { Icon } from "@/components/ui/icons";
import { MAX_SEMESTER_CREDITS, SEMESTER_DEFAULT_NAME, creditsProblem, gpaProblem } from "@/lib/cgpa";
import { handleMarkKeyDown } from "@/lib/focus";
import { removeSemester, updateSemester } from "@/lib/store";
import type { Semester } from "@/lib/types";

/** Columns shared by the header and every row: # | semester | credit hours | GPA | remove. */
const COLUMNS = "sm:grid-cols-[3rem_minmax(0,1fr)_8rem_8rem_3rem]";
const CELL = "sm:flex sm:min-h-12 sm:items-center sm:px-3";
const DIVIDER = "sm:border-l sm:border-line";

function ColumnsHeader() {
  const head = "py-1.5 text-[11px] font-medium text-muted";
  return (
    <div aria-hidden="true" className={`hidden border-b border-line bg-surface-2/20 sm:grid ${COLUMNS}`}>
      <span className={`${head} text-center`}>#</span>
      <span className={`${head} px-3 ${DIVIDER}`}>Semester</span>
      <span className={`${head} px-3 ${DIVIDER}`}>Credit Hours</span>
      <span className={`${head} px-3 ${DIVIDER}`}>GPA</span>
      <span className={`${head} ${DIVIDER}`} />
    </div>
  );
}

function SemesterRow({ semester, index }: { semester: Semester; index: number }) {
  const number = index + 1;
  const label = `${semester.name} ${number}`;
  const creditsError = creditsProblem(semester.credits, MAX_SEMESTER_CREDITS);
  const gpaError = gpaProblem(semester.gpa);
  const error = creditsError ? `Credit hours: ${creditsError}` : gpaError ? `GPA: ${gpaError}` : null;
  const numberInput = "field w-full tabular-nums";

  const removeButton = (
    <button
      type="button"
      onClick={() => removeSemester(semester.id)}
      aria-label={`Remove ${label}`}
      title="Remove semester"
      className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-err/10 hover:text-err"
    >
      <Icon name="close" size={15} />
    </button>
  );

  return (
    <div
      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-line px-4 py-2.5 last:border-0 sm:gap-0 sm:p-0 ${COLUMNS}`}
    >
      <span
        aria-hidden="true"
        className="w-5 text-center text-[13px] font-medium tabular-nums text-muted sm:flex sm:min-h-12 sm:w-auto sm:items-center sm:justify-center"
      >
        {number}
      </span>

      <div className={`${CELL} ${DIVIDER}`}>
        <input
          aria-label={`Semester ${number} name`}
          autoComplete="off"
          value={semester.name}
          onChange={(e) => {
            const name = e.target.value;
            updateSemester(semester.id, (s) => {
              s.name = name;
            });
          }}
          onBlur={(e) => {
            if (e.target.value.trim()) return;
            updateSemester(semester.id, (s) => {
              s.name = SEMESTER_DEFAULT_NAME;
            });
          }}
          className="field w-full font-medium"
        />
      </div>

      {/* Phones only: remove sits beside the name. */}
      <div className="sm:hidden">{removeButton}</div>

      {/* Phones: credit hours and GPA side by side on their own line. Wider screens: two table cells. */}
      <div className="col-span-3 grid grid-cols-2 gap-2 sm:contents">
        <label className={`block ${CELL} ${DIVIDER}`}>
          <span className="mb-1 block text-[11px] text-muted sm:hidden">Credit Hours</span>
          <input
            data-mark-input
            inputMode="decimal"
            autoComplete="off"
            aria-label={`Credit hours for ${label}`}
            aria-invalid={creditsError ? true : undefined}
            placeholder="e.g. 18"
            value={semester.credits}
            onChange={(e) => {
              const credits = e.target.value;
              updateSemester(semester.id, (s) => {
                s.credits = credits;
              });
            }}
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={handleMarkKeyDown}
            className={`${numberInput} ${creditsError ? "border-err" : ""}`}
          />
        </label>
        <label className={`block ${CELL} ${DIVIDER}`}>
          <span className="mb-1 block text-[11px] text-muted sm:hidden">GPA</span>
          <input
            data-mark-input
            inputMode="decimal"
            autoComplete="off"
            aria-label={`GPA for ${label}`}
            aria-invalid={gpaError ? true : undefined}
            placeholder="e.g. 3.50"
            value={semester.gpa}
            onChange={(e) => {
              const gpa = e.target.value;
              updateSemester(semester.id, (s) => {
                s.gpa = gpa;
              });
            }}
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={handleMarkKeyDown}
            className={`${numberInput} ${gpaError ? "border-err" : ""}`}
          />
        </label>
      </div>

      <div className={`hidden justify-center sm:flex sm:min-h-12 sm:items-center ${DIVIDER}`}>{removeButton}</div>

      {error && <p className="col-span-full text-xs text-err sm:px-4 sm:pb-2 sm:pt-0 sm:text-right">{error}</p>}
    </div>
  );
}

/** Semester-wise mode: one row per semester, laid out like the GPA page's courses. */
export function SemesterTable({ semesters }: { semesters: Semester[] }) {
  return (
    <>
      <ColumnsHeader />
      {semesters.map((semester, index) => (
        <SemesterRow key={semester.id} semester={semester} index={index} />
      ))}
      {semesters.length === 0 && (
        <p className="px-4 py-6 text-center text-[13px] text-muted">No semesters. Press + to add one.</p>
      )}
    </>
  );
}
