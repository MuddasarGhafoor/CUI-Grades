import { creditShare, type CourseResult, type PartResult } from "@/lib/calc";
import { formatMarks } from "@/lib/format";
import { ComponentBars } from "./breakdown-bar";

/**
 * Theory or lab: its marks out of 100 (quizzes, assignments, midterm and final, as CUI counts
 * them), then, when the subject has both parts, the same marks as its share of the course by
 * credit hours (2+1: theory out of 66.67, lab out of 33.33). One line per assessment under it.
 */
function PartSummary({ part, share }: { part: PartResult; share: number | null }) {
  return (
    <div className="min-w-0 flex-1 px-4 py-3">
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

/** The results row under the marks: theory and lab side by side on wide screens, stacked on phones. */
export function SubjectSummary({ result }: { result: CourseResult }) {
  const parts = [result.theory, result.lab].filter((p): p is PartResult => p !== null);
  const both = parts.length > 1;

  return (
    <section aria-label="Result" className="card flex flex-col divide-y divide-line lg:flex-row lg:divide-x lg:divide-y-0">
      {parts.map((part) => (
        <PartSummary key={part.part} part={part} share={both ? creditShare(part.credits, result.credits) : null} />
      ))}
    </section>
  );
}
