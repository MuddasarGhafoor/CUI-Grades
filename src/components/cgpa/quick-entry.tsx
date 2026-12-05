"use client";

import { MAX_SEMESTER_CREDITS, MAX_TOTAL_CREDITS, creditsProblem, gpaProblem } from "@/lib/cgpa";
import { handleMarkKeyDown } from "@/lib/focus";
import { updateQuickCgpa } from "@/lib/store";
import type { QuickCgpa } from "@/lib/types";

type FieldDef = {
  key: keyof QuickCgpa;
  label: string;
  ariaLabel: string;
  placeholder: string;
  hint: string;
} & ({ kind: "credits"; max: number } | { kind: "gpa" });

/** Two rows, two columns each: credit hours on the left, CGPA or GPA on the right. */
const ROWS: { id: string; title: string; fields: [FieldDef, FieldDef] }[] = [
  {
    id: "before",
    title: "Before This Semester",
    fields: [
      {
        key: "previousCredits",
        kind: "credits",
        max: MAX_TOTAL_CREDITS,
        label: "Credit Hours",
        ariaLabel: "Credit hours before this semester",
        placeholder: "e.g. 88",
        hint: "All credit hours you have passed so far",
      },
      {
        key: "previousCgpa",
        kind: "gpa",
        label: "CGPA",
        ariaLabel: "CGPA before this semester",
        placeholder: "e.g. 3.20",
        hint: "The CGPA on your last result",
      },
    ],
  },
  {
    id: "current",
    title: "This Semester",
    fields: [
      {
        key: "currentCredits",
        kind: "credits",
        max: MAX_SEMESTER_CREDITS,
        label: "Credit Hours",
        ariaLabel: "This semester's credit hours",
        placeholder: "e.g. 18",
        hint: "Credit hours you are taking this semester",
      },
      {
        key: "currentGpa",
        kind: "gpa",
        label: "GPA",
        ariaLabel: "This semester's GPA",
        placeholder: "e.g. 3.50",
        hint: "Your expected or actual GPA",
      },
    ],
  },
];

function Field({ def, value }: { def: FieldDef; value: string }) {
  const id = `cgpa-${def.key}`;
  const problem = def.kind === "credits" ? creditsProblem(value, def.max) : gpaProblem(value);

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-muted">
        {def.label}
      </label>
      <input
        id={id}
        data-mark-input
        inputMode="decimal"
        autoComplete="off"
        aria-label={def.ariaLabel}
        aria-invalid={problem ? true : undefined}
        aria-describedby={`${id}-hint`}
        placeholder={def.placeholder}
        value={value}
        onChange={(e) => updateQuickCgpa(def.key, e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={handleMarkKeyDown}
        className={`field h-10 w-full text-[15px] font-medium tabular-nums ${problem ? "border-err" : ""}`}
      />
      <p id={`${id}-hint`} className={`mt-1 text-[11px] ${problem ? "text-err" : "text-muted"}`}>
        {problem ?? def.hint}
      </p>
    </div>
  );
}

/** Quick mode: the CGPA so far as one block, plus this semester. */
export function QuickEntry({ quick }: { quick: QuickCgpa }) {
  return (
    <div className="divide-y divide-line">
      {ROWS.map((row) => (
        <div key={row.id} role="group" aria-labelledby={`cgpa-row-${row.id}`} className="px-4 py-4">
          <h3 id={`cgpa-row-${row.id}`} className="mb-3 text-[13px] font-semibold">
            {row.title}
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {row.fields.map((def) => (
              <Field key={def.key} def={def} value={quick[def.key]} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
