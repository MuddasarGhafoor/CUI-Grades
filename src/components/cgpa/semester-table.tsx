"use client";

import { Icon } from "@/components/ui/icons";
import { Segmented, type SegmentedOption } from "@/components/ui/segmented";
import {
  MAX_SEMESTER_CREDITS,
  SEMESTER_DEFAULT_NAME,
  creditsProblem,
  gpaProblem,
  type CgpaResult,
  type CgpaStep,
} from "@/lib/cgpa";
import { handleMarkKeyDown } from "@/lib/focus";
import { removeSemester, setSemesterInput, updateSemester } from "@/lib/store";
import { TONE_CLASS, gpaTone } from "@/lib/tones";
import type { Semester, SemesterInput } from "@/lib/types";

/**
 * Columns shared by the header and every row: # | semester | credit hours | typed value | worked-out value | remove.
 * The value the student types comes first and the one the page works out is always last:
 * CGPA then GPA when they type CGPAs, GPA then CGPA when they type GPAs.
 */
const COLUMNS = "sm:grid-cols-[3rem_minmax(0,1fr)_8rem_8rem_8rem_3rem]";
const CELL = "sm:flex sm:min-h-12 sm:items-center sm:px-3";
const DIVIDER = "sm:border-l sm:border-line";

/** CGPA first: most students know the CGPA the portal shows after each semester, not each GPA. */
const INPUT_OPTIONS: SegmentedOption<SemesterInput>[] = [
  { value: "cgpa", label: "CGPA", hint: "Type the CGPA after each semester, as the portal lists it" },
  { value: "gpa", label: "GPA", hint: "Type each semester's GPA" },
];

const INPUT_HINT: Record<SemesterInput, string> = {
  gpa: "Type each semester's GPA. The CGPA after it is worked out for you.",
  cgpa: "Your portal only lists the CGPA after each semester (S1 3.37, S2 3.21...)? Type those, and each semester's own GPA is worked out for you.",
};

/** Above the table: which value the student types for each semester. The other one is worked out. */
function InputChoice({ input }: { input: SemesterInput }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface-2/20 px-4 py-2.5">
      <span id="semester-input-label" className="text-xs font-medium">
        I know each semester&apos;s
      </span>
      <Segmented value={input} options={INPUT_OPTIONS} onChange={setSemesterInput} ariaLabelledBy="semester-input-label" />
      <p className="min-w-0 flex-1 basis-64 text-xs text-muted">{INPUT_HINT[input]}</p>
    </div>
  );
}

function ColumnsHeader({ input }: { input: SemesterInput }) {
  const head = "py-1.5 text-[11px] font-medium text-muted";
  const auto = <span className="font-normal opacity-75"> · worked out</span>;
  return (
    <div aria-hidden="true" className={`hidden border-b border-line bg-surface-2/20 sm:grid ${COLUMNS}`}>
      <span className={`${head} text-center`}>#</span>
      <span className={`${head} px-3 ${DIVIDER}`}>Semester</span>
      <span className={`${head} px-3 ${DIVIDER}`}>Credit Hours</span>
      <span className={`${head} px-3 ${DIVIDER}`}>{input === "cgpa" ? "CGPA" : "GPA"}</span>
      <span className={`${head} px-3 ${DIVIDER}`}>
        {input === "cgpa" ? "GPA" : "CGPA"}
        {auto}
      </span>
      <span className={`${head} ${DIVIDER}`} />
    </div>
  );
}

type ValueInputProps = {
  ariaLabel: string;
  value: string;
  placeholder: string;
  invalid: boolean;
  onChange: (value: string) => void;
};

function ValueInput({ ariaLabel, value, placeholder, invalid, onChange }: ValueInputProps) {
  return (
    <input
      data-mark-input
      inputMode="decimal"
      autoComplete="off"
      aria-label={ariaLabel}
      aria-invalid={invalid ? true : undefined}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={handleMarkKeyDown}
      className={`field w-full tabular-nums ${invalid ? "border-err" : ""}`}
    />
  );
}

/** A value the page works out, in a dashed box the same size as an input so the row stays even. */
function WorkedOut({ ariaLabel, value, toneClass }: { ariaLabel: string; value: number | null; toneClass: string }) {
  return (
    <output
      aria-label={ariaLabel}
      className={`flex h-8 w-full items-center rounded-lg border border-dashed border-line-strong bg-surface-2/30 px-3 text-[13px] tabular-nums ${
        value === null ? "text-muted" : `font-semibold ${toneClass}`
      }`}
    >
      {value === null ? "-" : value.toFixed(2)}
    </output>
  );
}

type SemesterRowProps = {
  semester: Semester;
  index: number;
  input: SemesterInput;
  /** This semester's counted step, if it could be counted. */
  step: CgpaStep | undefined;
  /** Typed CGPAs only: why this semester's numbers can't be right. */
  problem: string | null;
};

function SemesterRow({ semester, index, input, step, problem }: SemesterRowProps) {
  const number = index + 1;
  const label = `${semester.name} ${number}`;
  const typed = input === "gpa" ? semester.gpa : semester.cgpa;
  const creditsError = creditsProblem(semester.credits, MAX_SEMESTER_CREDITS);
  const valueError = gpaProblem(typed);
  const error = creditsError
    ? `Credit hours: ${creditsError}`
    : valueError
      ? `${input === "gpa" ? "GPA" : "CGPA"}: ${valueError}`
      : problem;

  const stepTone = step ? gpaTone(step.gpa) : null;
  const gpaCell =
    input === "gpa" ? (
      <ValueInput
        ariaLabel={`GPA for ${label}`}
        value={semester.gpa}
        placeholder="e.g. 3.50"
        invalid={Boolean(valueError)}
        onChange={(gpa) =>
          updateSemester(semester.id, (s) => {
            s.gpa = gpa;
          })
        }
      />
    ) : (
      <WorkedOut
        ariaLabel={`GPA for ${label}, worked out`}
        value={step?.gpa ?? null}
        toneClass={stepTone ? TONE_CLASS[stepTone].text : ""}
      />
    );
  const cgpaCell =
    input === "cgpa" ? (
      <ValueInput
        ariaLabel={`CGPA after ${label}`}
        value={semester.cgpa}
        placeholder="e.g. 3.37"
        invalid={Boolean(valueError || problem)}
        onChange={(cgpa) =>
          updateSemester(semester.id, (s) => {
            s.cgpa = cgpa;
          })
        }
      />
    ) : (
      <WorkedOut ariaLabel={`CGPA after ${label}, worked out`} value={step?.cgpa ?? null} toneClass="text-tone-violet" />
    );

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

  const phoneLabel = (text: string) => <span className="mb-1 block text-[11px] text-muted sm:hidden">{text}</span>;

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

      {/* Phones: credit hours, the typed value and the worked-out one side by side. Wider screens: three table cells. */}
      <div className="col-span-3 grid grid-cols-3 gap-2 sm:contents">
        <label className={`block ${CELL} ${DIVIDER}`}>
          {phoneLabel("Credit Hours")}
          <ValueInput
            ariaLabel={`Credit hours for ${label}`}
            value={semester.credits}
            placeholder="e.g. 18"
            invalid={Boolean(creditsError)}
            onChange={(credits) =>
              updateSemester(semester.id, (s) => {
                s.credits = credits;
              })
            }
          />
        </label>
        <div className={`block ${CELL} ${DIVIDER}`}>
          {phoneLabel(input === "cgpa" ? "CGPA" : "GPA")}
          {input === "cgpa" ? cgpaCell : gpaCell}
        </div>
        <div className={`block ${CELL} ${DIVIDER}`}>
          {phoneLabel(input === "cgpa" ? "GPA" : "CGPA")}
          {input === "cgpa" ? gpaCell : cgpaCell}
        </div>
      </div>

      <div className={`hidden justify-center sm:flex sm:min-h-12 sm:items-center ${DIVIDER}`}>{removeButton}</div>

      {error && <p className="col-span-full text-xs text-err sm:px-4 sm:pb-2 sm:pt-0 sm:text-right">{error}</p>}
    </div>
  );
}

/**
 * Semester-wise mode: one row per semester, laid out like the GPA page's courses. The student types
 * each semester's GPA or the CGPA after it; the other column is worked out as they type.
 */
export function SemesterTable({
  semesters,
  input,
  result,
}: {
  semesters: Semester[];
  input: SemesterInput;
  result: CgpaResult;
}) {
  const steps = new Map(result.steps.map((s) => [s.id, s]));

  // Typed CGPAs are worked out from the top down, so an empty row holds up the ones after it.
  let waitingOn: number | null = null;
  if (input === "cgpa" && !result.problem && result.counted < semesters.length) {
    const laterTyped = semesters.slice(result.counted + 1).some((s) => s.credits.trim() || s.cgpa.trim());
    if (laterTyped) waitingOn = result.counted + 1;
  }

  return (
    <>
      <InputChoice input={input} />
      <ColumnsHeader input={input} />
      {semesters.map((semester, index) => (
        <SemesterRow
          key={semester.id}
          semester={semester}
          index={index}
          input={input}
          step={steps.get(semester.id)}
          problem={result.problem?.id === semester.id ? result.problem.message : null}
        />
      ))}
      {semesters.length === 0 && (
        <p className="px-4 py-6 text-center text-[13px] text-muted">No semesters. Press + to add one.</p>
      )}
      {waitingOn !== null && (
        <p className="border-t border-line px-4 py-2 text-xs text-muted">
          Fill in both boxes of row {waitingOn} first. Each semester&apos;s GPA needs the semester before it.
        </p>
      )}
    </>
  );
}
