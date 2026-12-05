"use client";

import { MAX_SEMESTER_CREDITS, MAX_TOTAL_CREDITS, creditsProblem, gpaProblem } from "@/lib/cgpa";
import { handleMarkKeyDown } from "@/lib/focus";
import { updateQuickCgpa } from "@/lib/store";
import type { QuickCgpa } from "@/lib/types";

/** Columns shared by the header and both rows: row name | credit hours | CGPA or GPA. */
const COLUMNS = "grid-cols-3";
const CELL = "flex min-h-12 items-center px-3";
const DIVIDER = "border-l border-line";

type Box = { key: keyof QuickCgpa; ariaLabel: string; placeholder: string };

/**
 * Two rows: the CGPA so far as one block, then this semester. In each row the credit hours come
 * first, then the CGPA (the block before) or the GPA (this semester).
 */
const ROWS: {
  id: string;
  label: string;
  credits: Box & { max: number };
  value: Box & { name: "CGPA" | "GPA" };
}[] = [
  {
    id: "before",
    label: "Before This Semester",
    credits: {
      key: "previousCredits",
      max: MAX_TOTAL_CREDITS,
      ariaLabel: "Credit hours before this semester",
      placeholder: "e.g. 88",
    },
    value: { key: "previousCgpa", name: "CGPA", ariaLabel: "CGPA before this semester", placeholder: "e.g. 3.20" },
  },
  {
    id: "current",
    label: "This Semester",
    credits: {
      key: "currentCredits",
      max: MAX_SEMESTER_CREDITS,
      ariaLabel: "This semester's credit hours",
      placeholder: "e.g. 18",
    },
    value: { key: "currentGpa", name: "GPA", ariaLabel: "This semester's GPA", placeholder: "e.g. 3.50" },
  },
];

function BoxInput({ box, value, invalid }: { box: Box; value: string; invalid: boolean }) {
  return (
    <input
      data-mark-input
      inputMode="decimal"
      autoComplete="off"
      aria-label={box.ariaLabel}
      aria-invalid={invalid ? true : undefined}
      placeholder={box.placeholder}
      value={value}
      onChange={(e) => updateQuickCgpa(box.key, e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={handleMarkKeyDown}
      className={`field w-full tabular-nums ${invalid ? "border-err" : ""}`}
    />
  );
}

/** Quick mode: a small table, with the CGPA so far as one block, plus this semester. */
export function QuickEntry({ quick }: { quick: QuickCgpa }) {
  const head = "py-1.5 text-[11px] font-medium text-muted";
  return (
    <div>
      <div aria-hidden="true" className={`grid border-b border-line bg-surface-2/20 ${COLUMNS}`}>
        <span className={`${head} px-4`} />
        <span className={`${head} px-3 ${DIVIDER}`}>Credit Hours</span>
        <span className={`${head} px-3 ${DIVIDER}`}>CGPA / GPA</span>
      </div>
      {ROWS.map((row) => {
        const creditsError = creditsProblem(quick[row.credits.key], row.credits.max);
        const valueError = gpaProblem(quick[row.value.key]);
        const error = creditsError ? `Credit hours: ${creditsError}` : valueError ? `${row.value.name}: ${valueError}` : null;
        return (
          <div key={row.id} role="group" aria-labelledby={`cgpa-row-${row.id}`} className={`grid border-b border-line last:border-0 ${COLUMNS}`}>
            <span id={`cgpa-row-${row.id}`} className="flex min-h-12 items-center px-4 text-[13px] font-medium">
              {row.label}
            </span>
            <div className={`${CELL} ${DIVIDER}`}>
              <BoxInput box={row.credits} value={quick[row.credits.key]} invalid={Boolean(creditsError)} />
            </div>
            <div className={`${CELL} ${DIVIDER}`}>
              <BoxInput box={row.value} value={quick[row.value.key]} invalid={Boolean(valueError)} />
            </div>
            {error && <p className="col-span-full px-4 pb-2 text-right text-xs text-err">{error}</p>}
          </div>
        );
      })}
    </div>
  );
}
