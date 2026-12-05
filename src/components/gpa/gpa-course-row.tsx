"use client";

import { Icon } from "@/components/ui/icons";
import { Select } from "@/components/ui/select";
import { bandRanges, sortScale, type GradeBand } from "@/lib/grading";
import { GPA_DEFAULT_NAME, GPA_MAX_CREDITS, GPA_MIN_CREDITS, removeGpaCourse, updateGpaCourse } from "@/lib/store";
import type { GpaCourse } from "@/lib/types";

/** Columns shared by the header and every row: # | name | credit hours | grade | remove. */
export const GPA_COLUMNS = "sm:grid-cols-[3rem_minmax(0,1fr)_8rem_16rem_3rem]";
const CELL = "sm:flex sm:min-h-12 sm:items-center sm:px-3";
const DIVIDER = "sm:border-l sm:border-line";

/** Grade dropdown columns: GPA | Grade | Percentage. */
const GRADE_GRID = "grid-cols-[2.75rem_2.5rem_1fr]";
/**
 * The chosen grade on the button. Phones squeeze the first two columns so the percentage still fits
 * beside the credits box; there are no column titles on phones to line up with.
 */
const GRADE_DISPLAY_GRID = "grid-cols-[2.25rem_1.75rem_1fr] gap-2 sm:grid-cols-[2.75rem_2.5rem_1fr] sm:gap-3";

/** Top grade reads "85%+", the rest "80-84%", and F "Below 50%". */
export function rangeText(range: string): string {
  if (range.endsWith("-100")) return `${range.replace("-100", "")}%+`;
  return `${range}%`;
}

export function GpaColumnsHeader() {
  const head = "py-1.5 text-[11px] font-medium text-muted";
  return (
    <div aria-hidden="true" className={`hidden border-b border-line bg-surface-2/20 sm:grid ${GPA_COLUMNS}`}>
      <span className={`${head} text-center`}>#</span>
      <span className={`${head} px-3 ${DIVIDER}`}>Course</span>
      <span className={`${head} px-3 ${DIVIDER}`}>Credit Hours</span>
      {/* Three titles lined up with the dropdown's own columns (its padding, then the grid, then the arrow). */}
      <span className={`${head} px-3 ${DIVIDER}`}>
        <span className={`grid gap-3 pl-3 pr-[2.2rem] ${GRADE_GRID}`}>
          <span>GPA</span>
          <span>Grade</span>
          <span>Percentage</span>
        </span>
      </span>
      <span className={`${head} ${DIVIDER}`} />
    </div>
  );
}

type GpaCourseRowProps = {
  course: GpaCourse;
  /** Position in the list, from 0. Shown as 1, 2, 3 in the # column. */
  index: number;
  scale: GradeBand[];
};

/** One course: its number, editable name, a grade dropdown (GPA, grade, percentage), credit hours, and remove. */
export function GpaCourseRow({ course, index, scale }: GpaCourseRowProps) {
  const ranges = bandRanges(scale);
  const bands = sortScale(scale);
  const selected = bands.find((b) => b.letter === course.grade) ?? null;
  const number = index + 1;
  /** Names can repeat ("Course"), so screen reader labels carry the number too. */
  const label = `${course.name} ${number}`;

  const removeButton = (
    <button
      type="button"
      onClick={() => removeGpaCourse(course.id)}
      aria-label={`Remove ${label}`}
      title="Remove course"
      className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-err/10 hover:text-err"
    >
      <Icon name="close" size={15} />
    </button>
  );

  return (
    <div
      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-line px-4 py-2.5 last:border-0 sm:gap-0 sm:p-0 ${GPA_COLUMNS}`}
    >
      <span aria-hidden="true" className="w-5 text-center text-[13px] font-medium tabular-nums text-muted sm:flex sm:min-h-12 sm:w-auto sm:items-center sm:justify-center">
        {number}
      </span>

      <div className={`${CELL} ${DIVIDER}`}>
        <input
          aria-label={`Course ${number} name`}
          autoComplete="off"
          value={course.name}
          onChange={(e) => {
            const name = e.target.value;
            updateGpaCourse(course.id, (c) => {
              c.name = name;
            });
          }}
          onBlur={(e) => {
            if (e.target.value.trim()) return;
            updateGpaCourse(course.id, (c) => {
              c.name = GPA_DEFAULT_NAME;
            });
          }}
          className="field w-full font-medium"
        />
      </div>

      {/* Phones only: remove sits beside the name. */}
      <div className="sm:hidden">{removeButton}</div>

      {/* Phones: credit hours and grade side by side on their own line. Wider screens: two table cells. */}
      <div className="col-span-3 grid grid-cols-[6.75rem_minmax(0,1fr)] gap-2 sm:contents">
        <div className={`${CELL} ${DIVIDER}`}>
          <Select
            ariaLabel={`Credit hours for ${label}`}
            className="w-full"
            value={course.credits}
            onChange={(credits) =>
              updateGpaCourse(course.id, (c) => {
                c.credits = credits;
              })
            }
            options={Array.from({ length: GPA_MAX_CREDITS - GPA_MIN_CREDITS + 1 }, (_, i) => {
              const n = GPA_MIN_CREDITS + i;
              return { value: n, label: `${n} ${n === 1 ? "Credit" : "Credits"}` };
            })}
          />
        </div>

        <div className={`min-w-0 ${CELL} ${DIVIDER}`}>
          <Select
            ariaLabel={`Grade for ${label}`}
            className="w-full"
            checkSide="left"
            optionGrid={GRADE_GRID}
            menuColumns={["GPA", "Grade", "Percentage"]}
            value={course.grade ?? ""}
            onChange={(letter) =>
              updateGpaCourse(course.id, (c) => {
                c.grade = letter || null;
              })
            }
            display={
              selected ? (
                <span className={`grid items-center tabular-nums ${GRADE_DISPLAY_GRID}`}>
                  <span className="font-semibold">{selected.points.toFixed(2)}</span>
                  <span className="font-semibold">{selected.letter}</span>
                  <span className="truncate text-muted">{rangeText(ranges[selected.letter])}</span>
                </span>
              ) : (
                <span className="text-muted">N/A</span>
              )
            }
            options={[
              { value: "", label: "N/A" },
              ...bands.map((b) => ({
                value: b.letter,
                label: b.letter,
                columns: [b.points.toFixed(2), b.letter, rangeText(ranges[b.letter])],
              })),
            ]}
          />
        </div>
      </div>

      <div className={`hidden justify-center sm:flex sm:min-h-12 sm:items-center ${DIVIDER}`}>{removeButton}</div>
    </div>
  );
}
