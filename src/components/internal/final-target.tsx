"use client";

import { useId, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { rowLabel, rowSingular } from "@/lib/assessments";
import { formatMarks, formatPercent, titleCase } from "@/lib/format";
import { gradeForPercent, type Grade, type GradeBand } from "@/lib/grading";
import { setTargetOpen, updateCourse } from "@/lib/store";
import {
  finalTargets,
  neededMarks,
  projectedPercent,
  targetRow,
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
 * Under that, the GPA the grade is worth.
 */
function GradePicker({ target, row, onPick }: { target: TargetResult; row: TargetRow | null; onPick: (letter: string) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose a target grade"
      className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:justify-center"
    >
      {target.rows.map((r) => {
        const selected = row?.band.letter === r.band.letter;
        const locked = r.status === "out-of-reach";
        const secured = r.status === "secured";
        const gpa = r.band.points.toFixed(2);
        const hint = locked ? "out of reach" : secured ? "already yours" : `needs ${neededPercent(r)}% in each empty box`;
        return (
          <button
            key={r.band.letter}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${r.band.letter}, ${gpa} GPA, ${hint}`}
            title={`${r.band.letter} (${gpa} GPA): ${hint}`}
            disabled={locked}
            onClick={() => onPick(r.band.letter)}
            className={`flex h-16 flex-col items-center justify-center gap-1 rounded-lg border px-2 transition-colors disabled:cursor-not-allowed disabled:opacity-35 sm:min-w-14 ${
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
            <span className="text-[11px] font-medium leading-none tabular-nums">{gpa}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- the answer ---------- */

/** The biggest empty box (usually the final), with the marks it needs for this target. */
function exampleBox(target: TargetResult, row: TargetRow): { label: string; needed: number; total: number } | null {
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
  return best ? { label: best.label, needed: neededMarks(row, best.total), total: best.total } : null;
}

const PANEL = "flex flex-col rounded-xl border border-line bg-surface-2/30 p-4";
const PANEL_LABEL = "text-xs font-medium text-muted";

/** The card's big figure, with two short lines beside it saying what it means. */
function Headline({ value, valueClass, title, note }: { value: ReactNode; valueClass: string; title: ReactNode; note: ReactNode }) {
  return (
    <div className="mt-3 flex items-center gap-4">
      <span className={`shrink-0 font-display text-4xl leading-none tabular-nums ${valueClass}`}>{value}</span>
      <span className="min-w-0 text-[13px] leading-snug">
        <span className="block font-medium text-fg">{title}</span>
        <span className="block text-muted">{note}</span>
      </span>
    </div>
  );
}

/** The three levels, with the score range each covers (see difficulty). */
const LEVELS: { level: Difficulty; range: string }[] = [
  { level: "easy", range: "Up to 70%" },
  { level: "stretch", range: "71% to 90%" },
  { level: "hard", range: "Over 90%" },
];

const DIFFICULTY_BAR: Record<Difficulty, string> = { easy: "bg-tone-green", stretch: "bg-tone-amber", hard: "bg-tone-rose" };

/** Easy, Stretch and Hard side by side, with the one that applies lit up, under a line. */
function DifficultyScale({ level }: { level: Difficulty }) {
  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className={PANEL_LABEL}>How Hard Is It?</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {LEVELS.map((l) => {
          const active = l.level === level;
          return (
            <div key={l.level} aria-current={active ? "true" : undefined}>
              <span className={`block h-1.5 rounded-full ${active ? DIFFICULTY_BAR[l.level] : "bg-surface-2"}`} />
              <span className={`mt-1.5 block text-xs ${active ? `font-semibold ${DIFFICULTY_TEXT[l.level]}` : "text-muted"}`}>
                {DIFFICULTY_LABEL[l.level]}
              </span>
              <span className="block text-[11px] text-muted tabular-nums">{l.range}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A label and a value on one line at the foot of the card. */
function Footer({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-auto pt-5">
      <p className="flex items-baseline justify-between gap-3 border-t border-line pt-3 text-[13px]">
        <span className="min-w-0 text-muted">{label}</span>
        <span className="shrink-0 font-semibold tabular-nums">{children}</span>
      </p>
    </div>
  );
}

const gradeLine = (grade: Grade) => (
  <>
    <span className={`font-semibold ${gradeText(grade.letter)}`}>{grade.letter}</span> · {grade.points.toFixed(2)} GPA
  </>
);

/**
 * The plain answer for the grade picked: the score needed in every empty box, how hard that is,
 * and the biggest box as an example. Once every mark is in, the final result instead.
 */
function Answer({ target, row }: { target: TargetResult; row: TargetRow | null }) {
  if (target.complete) {
    const grade = target.currentGrade;
    return (
      <div className={PANEL}>
        <p className={PANEL_LABEL}>Final Result</p>
        <Headline
          value={formatPercent(target.currentPercent, 2)}
          valueClass="text-fg"
          title={<>Grade {gradeLine(grade)}</>}
          note={`Rounds to ${grade.roundedPercent}%`}
        />
        <Footer label="All marks are in">{gradeLine(grade)}</Footer>
      </div>
    );
  }

  if (!row) {
    return (
      <div className={PANEL}>
        <p className={PANEL_LABEL}>Best You Can Reach</p>
        <Headline
          value={formatPercent(target.maxPercent, 2)}
          valueClass="text-tone-rose"
          title="Under the 50% pass mark"
          note={`Even with full marks in the ${emptyBoxes(target.remaining)}`}
        />
      </div>
    );
  }

  const letter = <span className={`font-semibold ${gradeText(row.band.letter)}`}>{row.band.letter}</span>;

  if (row.status === "secured") {
    return (
      <div className={PANEL}>
        <p className={PANEL_LABEL}>Score Needed for {letter}</p>
        <Headline
          value="0%"
          valueClass="text-tone-green"
          title={<>{letter} is already yours</>}
          note={`Even with 0 in the ${emptyBoxes(target.remaining)}`}
        />
        <DifficultyScale level="easy" />
      </div>
    );
  }

  const level = difficulty(row);
  const example = exampleBox(target, row);
  return (
    <div className={PANEL}>
      <p className={PANEL_LABEL}>Score Needed for {letter}</p>
      <Headline
        value={`${neededPercent(row)}%`}
        valueClass={DIFFICULTY_TEXT[level]}
        title="In each empty box"
        note={`${target.remaining} ${target.remaining === 1 ? "box" : "boxes"} still to fill`}
      />
      <DifficultyScale level={level} />
      {example && (
        <Footer label={<>For example, {example.label}</>}>
          {formatMarks(example.needed)}
          <span className="font-normal text-muted">/{formatMarks(example.total)}</span>
        </Footer>
      )}
    </div>
  );
}

/* ---------- where you stand ---------- */

/**
 * One figure under the bar, in its own tile: its name on top above a line, then the % with its GPA, and the
 * grade letter large on the right behind a line. The hint shows on hover.
 */
function Stat({ label, hint, swatch, percent, grade }: { label: string; hint: string; swatch: ReactNode; percent: number; grade: Grade }) {
  return (
    <div title={hint} className="flex flex-col rounded-lg border border-line bg-surface p-3">
      <p className="-mx-3 flex min-w-0 items-center gap-1.5 border-b border-line px-3 pb-2.5 text-xs font-semibold">
        {swatch}
        {label}
      </p>
      <div className="mt-auto flex items-center gap-2 pt-3">
        <p className="min-w-0 flex-1">
          <span className="block whitespace-nowrap text-lg font-semibold leading-none tabular-nums">{formatPercent(percent, 2)}</span>
          <span className="mt-1.5 block text-xs text-muted tabular-nums">{grade.points.toFixed(2)} GPA</span>
        </p>
        <span
          aria-label={`Grade ${grade.letter}`}
          className={`flex w-10 shrink-0 items-center justify-center self-stretch border-l border-line font-display text-3xl leading-none ${gradeText(grade.letter)}`}
        >
          {grade.letter}
        </span>
      </div>
    </div>
  );
}

const STILL_POSSIBLE = "bg-[color-mix(in_srgb,var(--accent)_25%,transparent)]";
const SWATCH = "inline-block h-2 w-3 shrink-0 rounded-sm";

/**
 * One bar from 0 to 100: what is earned (empty boxes as 0), how far full marks in every empty
 * box could take it, and a line at the picked grade, with the 50% pass mark faintly behind.
 * Under it, the same three points as tiles: earned so far, with the target's marks, best possible.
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
          className={`absolute inset-y-0 left-0 rounded-full ${STILL_POSSIBLE} transition-[width] duration-300`}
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
          <span className={`${SWATCH} bg-accent`} /> Earned
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`${SWATCH} ${STILL_POSSIBLE}`} /> Still possible
        </span>
      </p>

      {/* A line between the bar and its three figures. */}
      <div
        className={`mt-5 grid gap-3 border-t border-line pt-4 sm:mt-auto ${goal !== null ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
      >
        <Stat
          label="Earned So Far"
          hint="Your marks now, with every empty box counted as 0"
          swatch={<span className={`${SWATCH} bg-accent`} aria-hidden="true" />}
          percent={target.currentPercent}
          grade={target.currentGrade}
        />
        {goal !== null && row && (
          <Stat
            label={`With ${row.band.letter} Marks`}
            hint={`If every empty box gets ${neededPercent(row)}%`}
            swatch={<span className="inline-block h-3 w-0.5 shrink-0 rounded-full bg-fg" aria-hidden="true" />}
            percent={projected}
            grade={gradeForPercent(projected, scale)}
          />
        )}
        <Stat
          label="Best Possible"
          hint="Full marks in every empty box"
          swatch={<span className={`${SWATCH} ${STILL_POSSIBLE}`} aria-hidden="true" />}
          percent={target.maxPercent}
          grade={target.maxGrade}
        />
      </div>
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
        {/* A list with no boxes (quizzes or assignments set to 0) has nothing to plan. */}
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

/**
 * Target grade, as a section that opens and closes: closed at first, then as the student last
 * left it. Top to bottom: the grade chips (centred), what each box needs for the grade picked,
 * then two cards: the score needed with how hard it is, and where you stand on a 0 to 100 bar.
 * Grades out of reach can't be picked, and once every mark is in it shows the final result.
 */
export function FinalTarget({ course, scale, open }: FinalTargetProps) {
  const target = finalTargets(course, scale);
  const bodyId = useId();
  if (!target) return null;

  // The pick is saved with the subject (Send to GPA uses it). It holds while reachable; otherwise
  // the best grade that still is shows.
  const row = targetRow(target, course.target);
  const pick = (letter: string) =>
    updateCourse(course.id, (c) => {
      c.target = letter;
    });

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
            What you need in the empty boxes for the grade you want
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
            {open ? "Hide" : "Show"}
            <Icon name="chevronDown" size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
      </h2>

      {open && (
        <div id={bodyId} className="space-y-5 border-t border-line p-4">
          {/* The grade chips, centred, with a line across the card under them. */}
          {!target.complete && (
            <div className="-mx-4 border-b border-line px-4 pb-5">
              <GradePicker target={target} row={row} onPick={pick} />
            </div>
          )}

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

          {/* Side by side only where the tiles have room for "100.00%" beside the grade letter. */}
          <div className={`grid gap-4 ${target.complete ? "" : "xl:grid-cols-2"}`}>
            <Answer target={target} row={row} />
            {!target.complete && <Standing target={target} row={row} scale={scale} />}
          </div>
        </div>
      )}
    </section>
  );
}
