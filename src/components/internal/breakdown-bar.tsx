import { rowLabel } from "@/lib/assessments";
import type { PartResult } from "@/lib/calc";
import { formatMarks } from "@/lib/format";

/** One colour per assessment, readable on both themes. Quizzes first, then assignments, mid, final. */
const COLORS = ["#14b8a6", "#3b82f6", "#a78bfa", "#f59e0b"];

const ROW = "grid grid-cols-[6.5rem_3.5rem_minmax(0,1fr)] items-center gap-2 text-xs";

/**
 * Each assessment on its own line: name, marks out of its weight, then its bar.
 * Theory and lab list them in the same order, so lab quizzes match theory quizzes in colour.
 * A list with no boxes (lab quizzes start at 0) counts for nothing, so it is left out.
 */
export function ComponentBars({ part }: { part: PartResult }) {
  return (
    <ul className="space-y-1.5">
      {part.components.map((c, i) => {
        if (c.boxes === 0) return null;
        const color = COLORS[i % COLORS.length];
        const width = c.marks === null || c.weight === 0 ? 0 : (c.marks / c.weight) * 100;
        return (
          <li key={c.def.key} className={ROW}>
            <span className="truncate text-muted">{rowLabel(c.def)}</span>
            <span className="text-right tabular-nums">
              {c.marks === null ? <span className="text-muted">-</span> : formatMarks(c.marks)}
              <span className="text-muted">/{c.weight}</span>
            </span>
            <span
              role="img"
              aria-label={`${rowLabel(c.def)}: ${c.marks === null ? "not entered" : `${formatMarks(c.marks)} of ${c.weight}`}`}
              className="h-1.5 overflow-hidden rounded-full bg-surface-2"
            >
              <span className="block h-full rounded-full transition-[width] duration-300" style={{ width: `${width}%`, background: color }} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
