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

const FIGURE_CARD = "card flex flex-col justify-center px-4 py-3.5";
const FIGURE_LABEL = "text-xs text-muted";
const FIGURE_NOTE = "mt-1.5 text-[11px] text-muted";

/** The GPA the course's marks give, with the grade beside it. */
function GpaCard({ result }: { result: CourseResult }) {
  const { grade } = result;
  const tone = grade ? TONE_CLASS[gradeTone(grade.letter) ?? "rose"] : null;
  return (
    <div className={FIGURE_CARD}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className={FIGURE_LABEL}>GPA</p>
          <p className="mt-1 text-2xl font-semibold leading-none tabular-nums">{grade ? grade.points.toFixed(2) : "-"}</p>
          <p className={FIGURE_NOTE}>Out of 4.00</p>
        </div>
        <p className={`font-display text-4xl leading-none ${tone ? tone.text : "text-muted"}`}>{grade?.letter ?? "-"}</p>
      </div>
    </div>
  );
}

/** The course's marks out of 100: theory and lab by credit hours, as the bars beside it add up. */
function MarksCard({ result }: { result: CourseResult }) {
  const { grade } = result;
  const tone = grade ? TONE_CLASS[gradeTone(grade.letter) ?? "rose"] : null;
  let note = "Nothing entered yet";
  if (grade) note = result.complete ? `Rounds to ${grade.roundedPercent}%` : `Rounds to ${grade.roundedPercent}% · empty exams count 0`;
  return (
    <div className={FIGURE_CARD}>
      <p className={FIGURE_LABEL}>Marks</p>
      <p className="mt-1 leading-none tabular-nums">
        <span className="text-2xl font-semibold">{result.started ? formatMarks(result.marks) : "-"}</span>
        <span className="text-[13px] text-muted">/100</span>
      </p>
      <span aria-hidden="true" className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-surface-2">
        <span
          className={`block h-full rounded-full transition-[width] duration-300 ${tone ? tone.bg : ""}`}
          style={{ width: `${Math.min(100, result.marks)}%` }}
        />
      </span>
      <p className={FIGURE_NOTE}>{note}</p>
    </div>
  );
}

/**
 * The results under the marks. Left: theory, with lab under it. Right: the GPA and the marks
 * for the whole course, one card each (side by side on phones, under the bars).
 */
export function SubjectSummary({ result }: { result: CourseResult }) {
  const parts = [result.theory, result.lab].filter((p): p is PartResult => p !== null);
  const both = parts.length > 1;

  return (
    <section aria-label="Result" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem]">
      {/* Equal rows, so theory and lab are the same height and line up with the two cards beside them. */}
      <div className="grid auto-rows-fr gap-4">
        {parts.map((part) => (
          <PartSummary key={part.part} part={part} share={both ? creditShare(part.credits, result.credits) : null} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:grid-rows-2">
        <GpaCard result={result} />
        <MarksCard result={result} />
      </div>
    </section>
  );
}
