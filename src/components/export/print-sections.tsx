import type { ExportBar, ExportDetail, ExportSection, ExportTrendPoint } from "@/lib/export/doc";
import { gpaTone } from "@/lib/tones";
import { PRINT, PRINT_TONE } from "./print-colors";

/** Blocks under the table on the printed sheet. Fixed colours, as paper is always light. */

const MAX_GPA = 4;
const barColor = (value: number) => PRINT_TONE[gpaTone(value) ?? "rose"].fg;

function Details({ items }: { items: ExportDetail[] }) {
  return (
    <dl>
      {items.map((item, i) => (
        <div
          key={item.label}
          className="flex items-baseline justify-between gap-3 px-4 py-2"
          style={{ borderTop: i > 0 ? `1px solid ${PRINT.line}` : undefined }}
        >
          <dt style={{ color: PRINT.muted }}>{item.label}</dt>
          <dd className="text-right font-semibold tabular-nums" style={{ color: item.tone ? PRINT_TONE[item.tone].fg : undefined }}>
            {item.value}
            {item.note && (
              <span className="font-normal" style={{ color: PRINT.muted }}>
                {" "}
                · {item.note}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Bars({ bars }: { bars: ExportBar[] }) {
  return (
    <ul className="space-y-3.5 px-4 py-3.5">
      {bars.map((bar) => {
        const color = bar.value === null ? PRINT.muted : barColor(bar.value);
        return (
          <li key={bar.label}>
            <p className="flex items-baseline justify-between gap-3 text-[9.5pt]">
              <span className={bar.strong ? "font-semibold" : undefined} style={{ color: bar.strong ? undefined : PRINT.muted }}>
                {bar.label}
              </span>
              <span className="font-semibold tabular-nums" style={{ color }}>
                {bar.value === null ? "-" : bar.value.toFixed(2)}
              </span>
            </p>
            <span
              className={`mt-1 block overflow-hidden rounded-full ${bar.strong ? "h-2.5" : "h-1.5"}`}
              style={{ background: PRINT.track }}
            >
              <span
                className="block h-full rounded-full"
                style={{ width: `${((bar.value ?? 0) / MAX_GPA) * 100}%`, background: color }}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Drawn at about the size it prints in a half block, so the text stays readable. */
const CHART = { w: 300, h: 190, top: 18, right: 12, bottom: 24, left: 30 };
const LINE_COLOR = { gpa: PRINT_TONE.blue.fg, cgpa: PRINT_TONE.violet.fg };

function TrendLegend() {
  return (
    <span className="flex gap-3 text-[8.5pt] font-normal" style={{ color: PRINT.muted }}>
      <span className="flex items-center gap-1.5">
        <span className="h-0.5 w-4 rounded" style={{ background: LINE_COLOR.cgpa }} /> CGPA
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-0 w-4 border-t-2 border-dashed" style={{ borderColor: LINE_COLOR.gpa }} /> GPA
      </span>
    </span>
  );
}

/** Semester GPA (dashed) and running CGPA (solid) as lines, with each CGPA written by its dot. */
function Trend({ points }: { points: ExportTrendPoint[] }) {
  if (points.length === 0) {
    return (
      <p className="px-4 py-8 text-center" style={{ color: PRINT.muted }}>
        No semesters counted yet.
      </p>
    );
  }
  const innerW = CHART.w - CHART.left - CHART.right;
  const innerH = CHART.h - CHART.top - CHART.bottom;
  // Lowest value shown: a half point under the lowest value, always at least one full point of range.
  const lowest = Math.min(...points.flatMap((p) => [p.gpa, p.cgpa]));
  const min = Math.min(Math.max(0, Math.floor((lowest - 0.25) * 2) / 2), 3);
  const x = (i: number) => CHART.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => CHART.top + (1 - (v - min) / (MAX_GPA - min)) * innerH;
  const ticks: number[] = [];
  for (let v = min; v <= MAX_GPA + 1e-9; v += 0.5) ticks.push(Number(v.toFixed(1)));
  const path = (key: "gpa" | "cgpa") =>
    points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
  // At most 8 axis labels; the last always shows, so the one just before it may be skipped.
  const labelEvery = Math.max(1, Math.ceil(points.length / 8));
  const last = points.length - 1;
  const showLabel = (i: number) => i === last || (i % labelEvery === 0 && last - i >= labelEvery);
  const anchor = (i: number) =>
    points.length === 1 ? "middle" : i === 0 ? "start" : i === points.length - 1 ? "end" : "middle";

  return (
    <div className="px-3 py-3">
      <svg viewBox={`0 0 ${CHART.w} ${CHART.h}`} className="block w-full" role="img" aria-label="GPA and CGPA by semester">
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={CHART.left}
              x2={CHART.left + innerW}
              y1={y(t)}
              y2={y(t)}
              stroke={PRINT.line}
              strokeDasharray={Number.isInteger(t) ? undefined : "2 4"}
            />
            <text x={CHART.left - 7} y={y(t)} dy="0.32em" textAnchor="end" fontSize="10" fill={PRINT.muted}>
              {t.toFixed(1)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          showLabel(i) ? (
            <text key={i} x={x(i)} y={CHART.h - 6} textAnchor={anchor(i)} fontSize="10" fill={PRINT.muted}>
              {p.label}
            </text>
          ) : null,
        )}
        {points.length > 1 && (
          <>
            <path d={path("gpa")} fill="none" stroke={LINE_COLOR.gpa} strokeWidth="1.5" strokeDasharray="5 4" />
            <path d={path("cgpa")} fill="none" stroke={LINE_COLOR.cgpa} strokeWidth="2.5" strokeLinejoin="round" />
          </>
        )}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(p.gpa)} r="2.75" fill="#ffffff" stroke={LINE_COLOR.gpa} strokeWidth="1.5" />
            <circle cx={x(i)} cy={y(p.cgpa)} r="3.5" fill={LINE_COLOR.cgpa} />
            {/* The CGPA sits on the side away from the GPA dot, so the two never overlap. */}
            {points.length <= 10 && (
              <text
                x={x(i)}
                y={p.gpa > p.cgpa ? y(p.cgpa) + 14 : y(p.cgpa) - 7}
                textAnchor={anchor(i)}
                fontSize="10"
                fontWeight="600"
                fill={PRINT.fg}
              >
                {p.cgpa.toFixed(2)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

function Body({ section }: { section: ExportSection }) {
  switch (section.kind) {
    case "details":
      return <Details items={section.items} />;
    case "bars":
      return <Bars bars={section.bars} />;
    case "trend":
      return <Trend points={section.points} />;
  }
}

/** One block: a titled box that never splits across pages, with an optional footnote at the bottom. */
export function PrintSection({ section }: { section: ExportSection }) {
  return (
    <section
      className={`flex break-inside-avoid flex-col overflow-hidden rounded-xl ${section.wide ? "col-span-2" : ""}`}
      style={{ border: `1px solid ${PRINT.line}` }}
    >
      <h2
        className="flex items-center justify-between gap-3 px-4 py-2 text-[10.5pt] font-semibold"
        style={{ background: PRINT.head, borderBottom: `1px solid ${PRINT.line}` }}
      >
        {section.title}
        {section.kind === "trend" && <TrendLegend />}
      </h2>
      <div className="flex flex-1 flex-col justify-center">
        <Body section={section} />
      </div>
      {section.footnote && (
        <p className="px-4 py-2 text-[9pt]" style={{ color: PRINT.muted, borderTop: `1px solid ${PRINT.line}` }}>
          {section.footnote}
        </p>
      )}
    </section>
  );
}
