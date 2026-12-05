import type { ReactNode } from "react";
import { creditShare, type CourseResult, type PartResult } from "@/lib/calc";
import { formatMarks } from "@/lib/format";
import { TONE_CLASS, gradeTone } from "@/lib/tones";
import { ComponentBars } from "./breakdown-bar";

/**
 * Theory or lab: its marks out of 100 (quizzes, assignments, midterm and final, as CUI counts
 * them), then, when the subject has both parts, the same marks as its share of the course by
 * credit hours (2+1: theory out of 66.67, lab out of 33.33). One line per assessment under it.
 */
function PartSummary({ part, share }: { part: PartResult; share: number | null }) {
  return (
    <div className="card px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line pb-2">
        <h3 className="text-[13px] font-semibold">{part.part === "theory" ? "Theory" : "Lab"}</h3>
        <p className="flex items-baseline gap-2 text-[13px] tabular-nums">
          <span>
            <span className="font-semibold">{formatMarks(part.marks)}</span>
            <span className="text-muted">/100</span>
          </span>
          {share !== null && (
            <>
              <span aria-hidden="true" className="text-muted">
                ·
              </span>
              <span title={`Share of the course by credit hours: ${share}%`}>
                <span className="font-semibold">{formatMarks((part.marks * share) / 100)}</span>
                <span className="text-muted">/{share}</span>
              </span>
            </>
          )}
        </p>
      </div>
      <div className="mt-2.5">
        <ComponentBars part={part} />
      </div>
    </div>
  );
}

const RING = { r: 42, stroke: 8 };
const CIRCUMFERENCE = 2 * Math.PI * RING.r;

/** A ring filled to value ÷ max in the grade's colour, with the figure written in the middle. */
function Ring({ value, max, color, label, children }: {
  value: number;
  max: number;
  color: string;
  label: string;
  children: ReactNode;
}) {
  const fill = Math.min(1, Math.max(0, value / max));
  return (
    <div role="img" aria-label={label} className="relative size-28 shrink-0 lg:size-32">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={RING.r} fill="none" strokeWidth={RING.stroke} className="stroke-surface-2" />
        {fill > 0 && (
          <circle
            cx="50"
            cy="50"
            r={RING.r}
            fill="none"
            stroke="currentColor"
            strokeWidth={RING.stroke}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - fill)}
            className={`transition-[stroke-dashoffset] duration-500 ${color}`}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

const FIGURE_CARD = "card flex flex-col items-center justify-center gap-3 px-3 py-4 text-center";
const FIGURE_LABEL = "text-xs font-medium text-muted";
const RING_VALUE = "text-2xl font-semibold leading-none tabular-nums";
const RING_NOTE = "mt-1 text-[11px] text-muted";

/** The GPA the course's marks give, as a ring out of 4.00, with the grade under it. */
function GpaCard({ result }: { result: CourseResult }) {
  const { grade } = result;
  const tone = grade ? TONE_CLASS[gradeTone(grade.letter) ?? "rose"].text : "text-muted";
  return (
    <div className={FIGURE_CARD}>
      <p className={FIGURE_LABEL}>GPA</p>
      <Ring value={grade?.points ?? 0} max={4} color={tone} label={grade ? `GPA ${grade.points.toFixed(2)} of 4.00` : "No GPA yet"}>
        <span className={RING_VALUE}>{grade ? grade.points.toFixed(2) : "-"}</span>
        <span className={RING_NOTE}>of 4.00</span>
      </Ring>
      <p className="flex items-baseline gap-1.5 text-xs text-muted">
        Grade <span className={`font-display text-xl leading-none ${tone}`}>{grade?.letter ?? "-"}</span>
      </p>
    </div>
  );
}

/** The course's marks as a ring out of 100: theory and lab by credit hours, as the bars add up. */
function MarksCard({ result }: { result: CourseResult }) {
  const { grade } = result;
  const tone = grade ? TONE_CLASS[gradeTone(grade.letter) ?? "rose"].text : "text-muted";
  return (
    <div
      className={FIGURE_CARD}
      title="Quizzes and assignments count the boxes filled in. An empty midterm or final counts 0."
    >
      <p className={FIGURE_LABEL}>Marks</p>
      <Ring
        value={result.marks}
        max={100}
        color={tone}
        label={result.started ? `${formatMarks(result.marks)} marks out of 100` : "No marks yet"}
      >
        <span className={RING_VALUE}>{result.started ? formatMarks(result.marks) : "-"}</span>
        <span className={RING_NOTE}>of 100</span>
      </Ring>
      <p className="text-xs text-muted">
        {grade ? `Rounds to ${grade.roundedPercent}%` : "Nothing entered yet"}
        {grade && !result.complete && <span className="block text-[11px]">Empty exams count 0</span>}
      </p>
    </div>
  );
}

/**
 * The results under the marks. Left: theory, with lab under it. Right: the GPA and the marks
 * for the whole course, side by side, each as tall as the two bar cards together.
 * Phones: the two cards side by side under the bars.
 */
export function SubjectSummary({ result }: { result: CourseResult }) {
  const parts = [result.theory, result.lab].filter((p): p is PartResult => p !== null);
  const both = parts.length > 1;

  return (
    <section aria-label="Result" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_23rem]">
      {/* Equal rows, so theory and lab are the same height and line up with the two cards beside them. */}
      <div className="grid auto-rows-fr gap-4">
        {parts.map((part) => (
          <PartSummary key={part.part} part={part} share={both ? creditShare(part.credits, result.credits) : null} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <GpaCard result={result} />
        <MarksCard result={result} />
      </div>
    </section>
  );
}
