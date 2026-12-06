"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icons";
import { rowLabel, rowSingular, type ComponentDef } from "@/lib/assessments";
import type { ComponentResult } from "@/lib/calc";
import { formatMarks, titleCase } from "@/lib/format";
import { updateCourse } from "@/lib/store";
import type { Course } from "@/lib/types";
import { BoxStepper } from "./box-stepper";
import { MarkField, markProblem } from "./mark-field";
import { TotalsDialog } from "./totals-dialog";

/**
 * Row grid, five columns on wider screens (no title row; each row reads on its own):
 *   pencil | name | mark boxes (then − and + for quizzes and assignments) | score | weight
 * Cells carry their own padding so the dividers run the full row height.
 * Phones: pencil, name, score and weight on the first line, boxes underneath.
 */
const COLUMNS = "sm:grid-cols-[3rem_7.5rem_minmax(0,1fr)_5.5rem_4rem]";
const ROW = `grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-2 border-b border-line px-4 py-2 last:border-0 sm:items-stretch sm:gap-0 sm:p-0 ${COLUMNS}`;
const CELL = "sm:row-start-1 sm:flex sm:min-h-12 sm:items-center";
const DIVIDER = "sm:border-l sm:border-line";
const EDIT = `sm:col-start-1 sm:justify-center ${CELL}`;
const NAME = `text-[13px] font-medium sm:col-start-2 sm:px-3 ${CELL} ${DIVIDER}`;
const BOXES = `col-span-4 flex flex-wrap items-center gap-1.5 sm:col-span-1 sm:col-start-3 sm:px-3 sm:py-2 ${CELL} ${DIVIDER}`;
const SCORE = `whitespace-nowrap text-right text-[13px] font-semibold tabular-nums sm:col-start-4 sm:justify-end sm:px-3 ${CELL} ${DIVIDER}`;
const WEIGHT = `text-right text-xs font-medium tabular-nums text-muted sm:col-start-5 sm:justify-end sm:pl-2 sm:pr-4 ${CELL} ${DIVIDER}`;

type ComponentBlockProps = {
  course: Course;
  def: ComponentDef;
  result: ComponentResult;
};

/**
 * One assessment on one row: a pencil to change the totals, the name, mark boxes (each 0 up to
 * its own total) with − and + for how many there are, the score earned and the weight it counts for.
 */
export function ComponentBlock({ course, def, result }: ComponentBlockProps) {
  const [editingTotals, setEditingTotals] = useState(false);
  const value = course.marks[def.key];
  const entries = Array.isArray(value) ? value : [value];
  const firstError = entries.map(markProblem).find(Boolean);
  const singular = titleCase(rowSingular(def));
  const label = rowLabel(def);
  const empty = entries.length === 0;

  function setObtained(index: number, text: string) {
    updateCourse(course.id, (c) => {
      const current = c.marks[def.key];
      const target = Array.isArray(current) ? current[index] : current;
      if (target) target.obtained = text;
    });
  }

  return (
    <div className={ROW}>
      <div className={EDIT}>
        {/* Out of the Tab order, so Tab moves from one mark box to the next. */}
        <button
          type="button"
          tabIndex={-1}
          disabled={empty}
          onClick={() => setEditingTotals(true)}
          aria-label={empty ? `No ${label.toLowerCase()} to change` : `Change total marks for ${label}`}
          title={empty ? `No ${label.toLowerCase()} yet: add one with +` : "Change total marks"}
          className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted"
        >
          <Icon name="pencil" size={15} />
        </button>
      </div>

      <p className={NAME}>{label}</p>

      {/* Grading percentage earned so far. The weight it counts towards is in the last column. */}
      <p className={`${SCORE} ${result.marks === null ? "text-muted" : "text-fg"}`}>
        {result.marks === null ? "-" : `${formatMarks(result.marks)}%`}
      </p>

      {/* Quizzes and assignments share 25%, so this changes when one of them has no boxes. */}
      <span className={WEIGHT}>{result.weight}%</span>

      <div className={BOXES}>
        {entries.map((mark, i) => (
          <MarkField
            key={i}
            id={`${course.id}-${def.key}-${i}`}
            label={def.kind === "list" ? `${singular} ${i + 1}` : singular}
            mark={mark}
            onChange={(text) => setObtained(i, text)}
          />
        ))}
        {empty && <span className="text-xs text-muted">No {label.toLowerCase()}</span>}
        {firstError && <span className="text-xs text-err">{firstError}</span>}
        {def.kind === "list" && <BoxStepper course={course} def={def} />}
      </div>

      {editingTotals && <TotalsDialog course={course} def={def} onClose={() => setEditingTotals(false)} />}
    </div>
  );
}
