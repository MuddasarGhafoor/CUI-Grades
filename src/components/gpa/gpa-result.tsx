import { ProgressRing } from "@/components/ui/progress-ring";
import { BOX, BOX_HEADER } from "@/components/ui/page-layout";
import { formatGpa } from "@/lib/format";
import type { GpaPageResult } from "@/lib/gpa";
import { TONE_CLASS, TONE_VAR, gpaTone, gradeTone } from "@/lib/tones";

/**
 * Table columns: # | course | credits | GPA | grade. GPA and grade sit side by side with no divider
 * between them, so they read as one result but still line up row to row.
 */
const COLUMNS = "grid-cols-[3rem_minmax(0,1fr)_4rem_4rem_4rem]";
const COLUMN_HEAD = "border-b border-line bg-surface-2/20 text-[11px] font-medium text-muted";

const Empty = () => <p className="m-auto px-4 py-6 text-center text-[13px] text-muted">No courses yet.</p>;

/**
 * Under the courses card: every course with its credits, GPA and grade, and a bar under each
 * course name showing where its grade sits out of 100%.
 */
export function GradingCard({ result }: { result: GpaPageResult }) {
  const { rows } = result;
  return (
    <section aria-label="Grading" className={BOX}>
      <h2 className={BOX_HEADER}>Grading</h2>
      <div className="flex flex-1 flex-col text-[13px]">
        <div aria-hidden="true" className={`grid ${COLUMN_HEAD} ${COLUMNS}`}>
          <span className="py-1.5 text-center">#</span>
          <span className="border-l border-line px-3 py-1.5">Course</span>
          <span className="border-l border-line px-3 py-1.5 text-center">Credits</span>
          <span className="border-l border-line py-1.5 pl-3">GPA</span>
          <span className="py-1.5 pr-3 text-center">Grade</span>
        </div>
        {rows.length === 0 && <Empty />}
        <ul>
          {rows.map(({ course, band, range, barPercent }, i) => {
            const tone = band ? (gradeTone(band.letter) ?? "rose") : null;
            return (
              <li key={course.id} className={`grid h-12 items-center border-b border-line last:border-0 ${COLUMNS}`}>
                <span className="text-center font-medium tabular-nums text-muted">{i + 1}</span>
                {/* Course name with its bar underneath. */}
                <span className="flex min-w-0 flex-col justify-center gap-1.5 self-stretch border-l border-line px-3">
                  <span className="truncate font-medium" title={course.name}>
                    {course.name}
                  </span>
                  <span
                    role="img"
                    aria-label={band ? `${course.name}: ${band.letter}, ${range}%` : `${course.name}: no grade`}
                    className="block h-1.5 overflow-hidden rounded-full bg-surface-2"
                  >
                    <span
                      className="block h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${barPercent ?? 0}%`, background: tone ? TONE_VAR[tone] : undefined }}
                    />
                  </span>
                </span>
                <span className="flex items-center justify-center self-stretch border-l border-line px-3 tabular-nums text-muted">
                  {course.credits}
                </span>
                {band && tone ? (
                  <>
                    <span className="flex items-center self-stretch border-l border-line pl-3 font-semibold tabular-nums">
                      {band.points.toFixed(2)}
                    </span>
                    <span className="pr-3 text-center">
                      <span className={`rounded-md px-1.5 py-px text-xs font-semibold ${TONE_CLASS[tone].soft}`}>
                        {band.letter}
                      </span>
                    </span>
                  </>
                ) : (
                  <span className="col-span-2 flex items-center justify-center self-stretch border-l border-line px-3 text-muted">
                    N/A
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Beside the grading table, always the same height as it: the semester GPA ring. */
export function SemesterGpaCard({ result }: { result: GpaPageResult }) {
  const { gpa, totalCredits } = result;
  const ringTone = gpaTone(gpa.gpa);
  return (
    <section aria-label="Semester GPA" className={BOX}>
      <h2 className={BOX_HEADER}>Semester GPA</h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-6">
        <ProgressRing
          value={gpa.gpa === null ? null : (gpa.gpa / 4) * 100}
          color={ringTone ? TONE_VAR[ringTone] : "var(--line-strong)"}
          size={140}
          stroke={10}
        >
          <div>
            <p className={`font-display text-4xl leading-none tabular-nums ${ringTone ? TONE_CLASS[ringTone].text : "text-muted"}`}>
              {formatGpa(gpa.gpa)}
            </p>
            <p className="mt-1 text-[11px] text-muted">of 4.00</p>
          </div>
        </ProgressRing>
        <p className="text-center text-xs text-muted">
          {gpa.credits} of {totalCredits} credit hours counted
        </p>
      </div>
    </section>
  );
}
