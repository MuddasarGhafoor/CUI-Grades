"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { rowLabel, rowSingular } from "@/lib/assessments";
import { formatMarks, formatPercent, titleCase } from "@/lib/format";
import { gradeForPercent, type Grade, type GradeBand } from "@/lib/grading";
import { setTargetOpen } from "@/lib/store";
import {
  finalTargets,
  neededMarks,
  projectedPercent,
  type TargetEntry,
  type TargetPart,
  type TargetResult,
  type TargetRow,
} from "@/lib/target";
import { TONE_CLASS, gradeTone } from "@/lib/tones";
import type { Course } from "@/lib/types";

type FinalTargetProps = {
  course: Course;
  scale: GradeBand[];
  /** Open or closed, as the student last left it (saved in settings). */
  open: boolean;
};

type Difficulty = "easy" | "stretch" | "hard";

/** How hard the score needed in the empty boxes is. */
function difficulty(row: TargetRow): Difficulty {
  if (row.x <= 0.7) return "easy";
  if (row.x <= 0.9) return "stretch";
  return "hard";
}

const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: "Easy", stretch: "Stretch", hard: "Hard" };

const DIFFICULTY_TEXT: Record<Difficulty, string> = {
  easy: "text-tone-green",
  stretch: "text-tone-amber",
  hard: "text-tone-rose",
};

const DIFFICULTY_PILL: Record<Difficulty, string> = {
  easy: "bg-tone-green/12 text-tone-green",
  stretch: "bg-tone-amber/12 text-tone-amber",
  hard: "bg-tone-rose/12 text-tone-rose",
};

const DIFFICULTY_CHIP: Record<Difficulty, string> = {
  easy: "border-tone-green/50 text-tone-green",
  stretch: "border-tone-amber/50 text-tone-amber",
  hard: "border-tone-rose/50 text-tone-rose",
};

const gradeText = (letter: string) => TONE_CLASS[gradeTone(letter) ?? "rose"].text;
/** The score needed in every empty box, as a whole percentage (rounded up). */
const neededPercent = (row: TargetRow) => Math.ceil(row.x * 100);
const emptyBoxes = (n: number) => `${n} empty ${n === 1 ? "box" : "boxes"}`;

/* ---------- grade picker ---------- */

/**
 * Every passing grade as a button, each showing what it needs: the score in every empty box,
 * a tick once it is already yours, or a dash when it is out of reach (and can't be picked).
 */
function GradePicker({ target, row, onPick }: { target: TargetResult; row: TargetRow | null; onPick: (letter: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Choose a target grade" className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap">
      {target.rows.map((r) => {
        const selected = row?.band.letter === r.band.letter;
        const locked = r.status === "out-of-reach";
        const secured = r.status === "secured";
        const hint = locked ? "out of reach" : secured ? "already yours" : `needs ${neededPercent(r)}% in each empty box`;
        return (
          <button
            key={r.band.letter}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${r.band.letter}, ${hint}`}
            title={`${r.band.letter}: ${hint}`}
            disabled={locked}
            onClick={() => onPick(r.band.letter)}
            className={`flex h-12 flex-col items-center justify-center gap-1 rounded-lg border px-2 transition-colors disabled:cursor-not-allowed disabled:opacity-35 sm:min-w-14 ${
              selected
                ? "border-[color-mix(in_srgb,var(--accent)_60%,var(--line-strong))] bg-surface-2"
                : "border-line enabled:hover:bg-surface-2/60"
            }`}
          >
            <span className={`text-sm font-semibold leading-none ${selected ? gradeText(r.band.letter) : "text-fg"}`}>
              {r.band.letter}
            </span>
            <span className="flex h-3 items-center text-[10px] leading-none tabular-nums text-muted">
              {secured ? <Icon name="check" size={12} className="text-tone-green" /> : locked ? "-" : `${neededPercent(r)}%`}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- the answer ---------- */

/** The biggest empty box (usually the final) with the marks it needs: "44/50 in Theory Final Exam". */
function exampleBox(target: TargetResult, row: TargetRow): string | null {
  const both = target.parts.length > 1;
  let best: { label: string; total: number } | null = null;
  for (const part of target.parts) {
    for (const component of part.components) {
      for (let i = 0; i < component.entries.length; i++) {
        const entry = component.entries[i];
        if (entry.state !== "todo" || (best && entry.total <= best.total)) continue;
        const name = component.def.kind === "list" ? `${titleCase(rowSingular(component.def))} ${i + 1}` : rowLabel(component.def);
        best = { label: both ? `${part.part === "lab" ? "Lab" : "Theory"} ${name}` : name, total: entry.total };
      }
    }
  }
  return best ? `${formatMarks(neededMarks(row, best.total))}/${formatMarks(best.total)} in ${best.label}` : null;
}

const PANEL = "flex flex-col rounded-xl border border-line bg-surface-2/30 p-4";
const PANEL_LABEL = "text-xs text-muted";
const PANEL_FOOT = "mt-auto border-t border-line pt-3 text-[13px] text-muted";

/** A grade letter with its GPA, as used across the answer: "A · 4.00 GPA". */
function GradeWithGpa({ grade }: { grade: Grade }) {
  return (
    <>
      <span className={`font-semibold ${gradeText(grade.letter)}`}>{grade.letter}</span>
      {" · "}
      <span className="font-semibold text-fg tabular-nums">{grade.points.toFixed(2)}</span> GPA
    </>
  );
}

/** The plain answer to "what do I need?", for the grade picked (or the final result once complete). */
function Answer({ target, row, scale }: { target: TargetResult; row: TargetRow | null; scale: GradeBand[] }) {
  if (target.complete) {
    return (
      <div className={PANEL}>
        <p className={PANEL_LABEL}>Final Result</p>
        <p className="mt-1.5 flex items-baseline gap-3">
          <span className="font-display text-4xl leading-none tabular-nums">{formatPercent(target.currentPercent, 2)}</span>
          <span className={`font-display text-3xl leading-none ${gradeText(target.currentGrade.letter)}`}>
            {target.currentGrade.letter}
          </span>
        </p>
        <p className="mt-3 text-xs text-muted">
          All marks are in. It rounds to {target.currentGrade.roundedPercent}%: <GradeWithGpa grade={target.currentGrade} />.
        </p>
      </div>
    );
  }

  if (!row) {
    return (
      <div className={PANEL}>
        <p className={PANEL_LABEL}>Best You Can Reach</p>
        <p className="mt-1.5 flex items-baseline gap-3">
          <span className="font-display text-4xl leading-none tabular-nums">{formatPercent(target.maxPercent, 2)}</span>
          <span className={`font-display text-3xl leading-none ${gradeText(target.maxGrade.letter)}`}>{target.maxGrade.letter}</span>
        </p>
        <p className="mt-3 text-xs text-muted">Even full marks in the {emptyBoxes(target.remaining)} stay under the 50% pass mark.</p>
      </div>
    );
  }

  if (row.status === "secured") {
    return (
      <div className={PANEL}>
        <p className={PANEL_LABEL}>
          For <span className={`font-semibold ${gradeText(row.band.letter)}`}>{row.band.letter}</span>
        </p>
        <p className="mt-1.5 flex items-center gap-2 font-display text-3xl leading-none text-tone-green">
          <Icon name="check" size={26} /> Already Yours
        </p>
        <p className="mt-3 text-xs text-muted">
          Even 0 in the {emptyBoxes(target.remaining)} gives {formatPercent(target.currentPercent, 2)}.
        </p>
        <p className={`${PANEL_FOOT} mt-4`}>
          Full marks in them would give {formatPercent(target.maxPercent, 2)}: <GradeWithGpa grade={target.maxGrade} />.
        </p>
      </div>
    );
  }

  const level = difficulty(row);
  const example = exampleBox(target, row);
  const projected = projectedPercent(target, row);
  return (
    <div className={PANEL}>
      <p className={PANEL_LABEL}>
        For <span className={`font-semibold ${gradeText(row.band.letter)}`}>{row.band.letter}</span>, score at least
      </p>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={`font-display text-4xl leading-none tabular-nums ${DIFFICULTY_TEXT[level]}`}>{neededPercent(row)}%</span>
        <span className="text-[13px] text-muted">in each of the {emptyBoxes(target.remaining)}</span>
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${DIFFICULTY_PILL[level]}`}>{DIFFICULTY_LABEL[level]}</span>
        {example && <span>For example, {example}.</span>}
      </p>
      <p className={`${PANEL_FOOT} mt-4`}>
        You would finish at <span className="font-semibold text-fg">{formatPercent(projected, 2)}</span>:{" "}
        <GradeWithGpa grade={gradeForPercent(projected, scale)} />.
      </p>
    </div>
  );
}

/* ---------- where you stand ---------- */

function Stat({ label, hint, percent, grade }: { label: string; hint: string; percent: number; grade: Grade }) {
  return (
    <div title={hint} className="min-w-0">
      <dt className="truncate text-[11px] text-muted">{label}</dt>
      <dd className="mt-0.5 flex items-baseline gap-1.5">
        <span className="text-[15px] font-semibold tabular-nums">{formatPercent(percent, 2)}</span>
        <span className={`font-display text-base leading-none ${gradeText(grade.letter)}`}>{grade.letter}</span>
      </dd>
      <dd className="text-[11px] text-muted tabular-nums">{grade.points.toFixed(2)} GPA</dd>
    </div>
  );
}

/**
 * One bar from 0 to 100: what is earned (empty boxes as 0), how far full marks in every empty
 * box could take it, and a line at the picked grade, with the 50% pass mark faintly behind.
 */
function Standing({ target, row, scale }: { target: TargetResult; row: TargetRow | null; scale: GradeBand[] }) {
  const earned = Math.min(100, target.currentPercent);
  const best = Math.min(100, target.maxPercent);
  const goal = row && row.status === "possible" ? row.band.min : null;
  const projected = projectedPercent(target, row);

  return (
    <div className={PANEL}>
      <p className={PANEL_LABEL}>Where You Stand</p>
      <div className="relative mt-8 h-3 rounded-full bg-surface-2">
        <span className="absolute inset-y-0 left-1/2 w-px bg-line-strong" aria-hidden="true" />
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-[color-mix(in_srgb,var(--accent)_25%,transparent)] transition-[width] duration-300"
          style={{ width: `${best}%` }}
        />
        <span className="absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-300" style={{ width: `${earned}%` }} />
        {goal !== null && row && (
          <span
            className="absolute -top-6 -bottom-1.5 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${goal}%` }}
          >
            <span className={`whitespace-nowrap text-[11px] font-semibold leading-none ${gradeText(row.band.letter)}`}>
              {row.band.letter} {goal}%
            </span>
            <span className="mt-1 w-0.5 flex-1 rounded-full bg-fg" />
          </span>
        )}
      </div>
      <div className="mt-1.5 grid grid-cols-3 text-[10px] text-muted tabular-nums">
        <span>0</span>
        <span className="text-center">50 Pass</span>
        <span className="text-right">100</span>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-3 rounded-sm bg-accent" /> Earned
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-3 rounded-sm bg-[color-mix(in_srgb,var(--accent)_25%,transparent)]" /> Still possible
        </span>
      </p>

      <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-line pt-3">
        <Stat
          label="Earned So Far"
          hint="Your marks so far, with every empty box counted as 0"
          percent={target.currentPercent}
          grade={target.currentGrade}
        />
        {goal !== null && row ? (
          <Stat
            label={`With ${row.band.letter} Marks`}
            hint="If every empty box gets the mark shown below"
            percent={projected}
            grade={gradeForPercent(projected, scale)}
          />
        ) : (
          <div aria-hidden="true" />
        )}
        <Stat label="Best Possible" hint="Full marks in every empty box" percent={target.maxPercent} grade={target.maxGrade} />
      </dl>
    </div>
  );
}

/* ---------- what each box needs ---------- */

const CHIP = "inline-flex h-7 min-w-14 items-center justify-center rounded-md px-2 text-[13px] tabular-nums";

/** One box: your mark if filled, the mark needed if empty. */
function Chip({ entry, row }: { entry: TargetEntry; row: TargetRow | null }) {
  const total = <span className="text-[11px] font-normal text-muted">/{formatMarks(entry.total)}</span>;

  if (entry.state === "done") {
    return (
      <span className={`${CHIP} bg-surface-2 font-semibold`} title="Your mark">
        {formatMarks(entry.obtained)}
        {total}
      </span>
    );
  }
  if (entry.state === "invalid") {
    return (
      <span className={`${CHIP} border border-err text-err`} title="This mark isn't counted. Fix it above.">
        !{total}
      </span>
    );
  }
  // Empty box: show what it needs, or "-" when anything will do.
  if (!row || row.status !== "possible") {
    return (
      <span className={`${CHIP} border border-dashed border-line-strong text-muted`} title="Still to come: any mark will do">
        -{total}
      </span>
    );
  }
  return (
    <span className={`${CHIP} border border-dashed font-semibold ${DIFFICULTY_CHIP[difficulty(row)]}`} title="Needed">
      {formatMarks(neededMarks(row, entry.total))}
      {total}
    </span>
  );
}

/** Plan rows: name cell, then the chips cell behind a divider (stacked on phones). */
const PLAN_ROW = "grid grid-cols-1 sm:grid-cols-[7rem_minmax(0,1fr)]";
const PLAN_NAME = "flex items-center px-3 pt-2 text-[13px] sm:py-2";
const PLAN_CHIPS = "flex flex-wrap items-center gap-1.5 px-3 pb-2 pt-1.5 sm:border-l sm:border-line sm:py-2";

/** Theory or lab as a framed mini-table, styled like the marks cards above. */
function PartPlan({ part, row }: { part: TargetPart; row: TargetRow | null }) {
  const isLab = part.part === "lab";
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <h4 className="border-b border-line bg-surface-2/40 px-3 py-1.5 text-[13px] font-semibold">
        {isLab ? "Lab" : "Theory"}
      </h4>
      <div className="divide-y divide-line">
        {/* A list with no boxes (lab quizzes start at 0) has nothing to plan. */}
        {part.components
          .filter(({ entries }) => entries.length > 0)
          .map(({ def, entries }) => (
            <div key={def.key} className={PLAN_ROW}>
              <span className={PLAN_NAME}>{rowLabel(def)}</span>
              <span className={PLAN_CHIPS}>
                {entries.map((entry, i) => (
                  <Chip key={i} entry={entry} row={row} />
                ))}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ---------- the section ---------- */

/** One line for the closed section, so the answer shows without opening it. */
function summaryText(target: TargetResult, row: TargetRow | null): ReactNode {
  if (target.complete) {
    const { letter } = target.currentGrade;
    return (
      <>
        Final: {formatPercent(target.currentPercent, 2)}, <span className={`font-semibold ${gradeText(letter)}`}>{letter}</span>
      </>
    );
  }
  if (!row) return `Best possible: ${formatPercent(target.maxPercent, 2)}`;
  const letter = <span className={`font-semibold ${gradeText(row.band.letter)}`}>{row.band.letter}</span>;
  if (row.status === "secured") return <>{letter} is already yours</>;
  return (
    <>
      {letter} needs {neededPercent(row)}% in each empty box
    </>
  );
}

/**
 * Target grade, as a section that opens and closes (it stays as the student last left it).
 * Pick a grade to see the score it needs in every empty box, how hard that is, where you stand
 * on a 0 to 100 bar, and what each box needs. Grades out of reach can't be picked, and once
 * every mark is in it shows the final result.
 */
export function FinalTarget({ course, scale, open }: FinalTargetProps) {
  const target = finalTargets(course, scale);
  const [picked, setPicked] = useState<string | null>(null);
  const bodyId = useId();
  if (!target) return null;

  const selectable = (r: TargetRow) => r.status !== "out-of-reach";
  // Keep the student's pick while it is reachable; otherwise fall to the best grade that still is.
  const row = target.rows.find((r) => r.band.letter === picked && selectable(r)) ?? target.rows.find(selectable) ?? null;

  return (
    <section aria-label="Target grade" className="card overflow-hidden">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setTargetOpen(!open)}
          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2/40"
        >
          <span className="shrink-0 text-sm font-semibold">Target Grade</span>
          <span className="min-w-0 flex-1 truncate text-xs text-muted">
            {!open
              ? summaryText(target, row)
              : target.complete
                ? "All marks are in"
                : "What you need in the empty boxes for the grade you want"}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
            {open ? "Hide" : "Show"}
            <Icon name="chevronDown" size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
      </h2>

      {open && (
        <div id={bodyId} className="space-y-4 border-t border-line p-4">
          {!target.complete && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <span className="text-[13px] font-medium">Aim For</span>
              <GradePicker target={target} row={row} onPick={setPicked} />
            </div>
          )}

          <div className={`grid gap-4 ${target.complete ? "" : "lg:grid-cols-2"}`}>
            <Answer target={target} row={row} scale={scale} />
            {!target.complete && <Standing target={target} row={row} scale={scale} />}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
              <h3 className="text-[13px] font-semibold">{target.complete ? "Your Marks" : "What Each Box Needs"}</h3>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block size-3 rounded-sm bg-surface-2" /> Your mark
                </span>
                {!target.complete && (
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block size-3 rounded-sm border border-dashed border-line-strong" /> Needed
                  </span>
                )}
              </p>
            </div>
            <div className={`grid gap-3 ${target.parts.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {target.parts.map((part) => (
                <PartPlan key={part.part} part={part} row={target.complete ? null : row} />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
