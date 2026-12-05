import { Icon } from "@/components/ui/icons";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  MAX_GPA,
  cgpaRemark,
  formatChange,
  formatChangePercent,
  isFlat,
  type CgpaResult,
  type CgpaStep,
} from "@/lib/cgpa";
import { formatGpa, formatMarks } from "@/lib/format";
import { TONE_CLASS, TONE_VAR, gpaTone } from "@/lib/tones";
import { CGPA_MAIN_WIDTH } from "./layout";
import { TrendChart } from "./trend-chart";

const BOX = "card flex flex-col overflow-hidden";
const BOX_HEADER = "border-b border-line px-4 py-2.5 text-sm font-semibold";

/** Up, down or flat, with colour: "▲ +0.12 (+3.4%)". */
function ChangeChip({ change, percent }: { change: number; percent: number | null }) {
  const flat = isFlat(change);
  const up = change > 0;
  const tone = flat ? "text-muted border-line-strong" : up ? "text-ok border-ok/40 bg-ok/10" : "text-err border-err/40 bg-err/10";
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${tone}`}>
      {!flat && <Icon name={up ? "arrowUp" : "arrowDown"} size={13} />}
      {formatChange(change)}
      {percent !== null && <span className="font-medium opacity-80">({formatChangePercent(percent)})</span>}
    </span>
  );
}

/** Big CGPA ring, the change since the step before, and a short remark. */
function CgpaCard({ result }: { result: CgpaResult }) {
  const tone = gpaTone(result.cgpa);
  const needsMore =
    result.mode === "quick" ? "Fill in both rows to see the change" : "Add a second semester to see the change";

  return (
    <section aria-label="CGPA" className={BOX}>
      <h2 className={BOX_HEADER}>CGPA</h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-6 text-center">
        <ProgressRing
          value={result.cgpa === null ? null : (result.cgpa / MAX_GPA) * 100}
          color={tone ? TONE_VAR[tone] : "var(--line-strong)"}
          size={140}
          stroke={10}
        >
          <div>
            <p className={`font-display text-4xl leading-none tabular-nums ${tone ? TONE_CLASS[tone].text : "text-muted"}`}>
              {formatGpa(result.cgpa)}
            </p>
            <p className="mt-1 text-[11px] text-muted">of 4.00</p>
          </div>
        </ProgressRing>

        {result.cgpa === null ? (
          <p className="text-xs text-muted">Enter credit hours and a GPA to see your CGPA</p>
        ) : result.change !== null && result.before !== null ? (
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted">
            <ChangeChip change={result.change} percent={result.changePercent} />
            from {formatGpa(result.before)}
          </p>
        ) : (
          <p className="text-xs text-muted">{needsMore}</p>
        )}

        {result.cgpa !== null && <p className="max-w-64 text-xs text-muted">{cgpaRemark(result.cgpa)}</p>}
      </div>
    </section>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px]">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

const Muted = ({ children }: { children: React.ReactNode }) => <span className="font-normal text-muted">{children}</span>;

/** The numbers behind the CGPA, worded for the mode in use. */
function DetailsCard({ result }: { result: CgpaResult }) {
  const step = (id: string) => result.steps.find((s) => s.id === id) ?? null;
  const change =
    result.change !== null ? <ChangeChip change={result.change} percent={result.changePercent} /> : <Muted>-</Muted>;

  let rows: React.ReactNode;
  if (result.mode === "quick") {
    const before = step("previous");
    const current = step("current");
    rows = (
      <>
        <DetailRow label="CGPA Before">
          {before ? (
            <>
              {before.gpa.toFixed(2)} <Muted>· {formatMarks(before.credits)} CH</Muted>
            </>
          ) : (
            <Muted>-</Muted>
          )}
        </DetailRow>
        <DetailRow label="This Semester GPA">
          {current ? (
            <>
              {current.gpa.toFixed(2)} <Muted>· {formatMarks(current.credits)} CH</Muted>
            </>
          ) : (
            <Muted>-</Muted>
          )}
        </DetailRow>
        <DetailRow label="Total Credit Hours">{result.credits > 0 ? formatMarks(result.credits) : <Muted>-</Muted>}</DetailRow>
        <DetailRow label="New CGPA">
          <span className="text-tone-violet">{formatGpa(result.cgpa)}</span>
        </DetailRow>
        <DetailRow label="Change">{change}</DetailRow>
      </>
    );
  } else {
    rows = (
      <>
        <DetailRow label="Semesters Counted">
          {result.counted} <Muted>of {result.total}</Muted>
        </DetailRow>
        <DetailRow label="Total Credit Hours">{result.credits > 0 ? formatMarks(result.credits) : <Muted>-</Muted>}</DetailRow>
        <DetailRow label="Highest GPA">
          {result.best ? (
            <>
              {result.best.gpa.toFixed(2)} <Muted>· {result.best.label}</Muted>
            </>
          ) : (
            <Muted>-</Muted>
          )}
        </DetailRow>
        <DetailRow label="Lowest GPA">
          {result.lowest ? (
            <>
              {result.lowest.gpa.toFixed(2)} <Muted>· {result.lowest.label}</Muted>
            </>
          ) : (
            <Muted>-</Muted>
          )}
        </DetailRow>
        <DetailRow label="Last Change">{change}</DetailRow>
      </>
    );
  }

  return (
    <section aria-label="Details" className={BOX}>
      <h2 className={BOX_HEADER}>Details</h2>
      <dl className="flex flex-1 flex-col justify-center divide-y divide-line">{rows}</dl>
    </section>
  );
}

/** Quick mode: CGPA before, this semester's GPA and the new CGPA as bars out of 4.00. */
function ComparisonCard({ result }: { result: CgpaResult }) {
  const bars = result.steps.map((s) => ({
    id: s.id,
    label: s.kind === "cgpa" ? "CGPA Before" : "This Semester GPA",
    value: s.gpa,
  }));
  if (result.steps.length === 2 && result.cgpa !== null) bars.push({ id: "new", label: "New CGPA", value: result.cgpa });

  return (
    <section aria-label="Comparison" className={BOX}>
      <h2 className={BOX_HEADER}>Comparison</h2>
      <ul className="space-y-3 px-4 py-4">
        {bars.map((bar) => {
          const tone = gpaTone(bar.value) ?? "rose";
          const strong = bar.id === "new";
          return (
            <li key={bar.id}>
              <p className="flex items-baseline justify-between gap-3 text-xs">
                <span className={strong ? "font-semibold" : "text-muted"}>{bar.label}</span>
                <span className={`tabular-nums font-semibold ${TONE_CLASS[tone].text}`}>{bar.value.toFixed(2)}</span>
              </p>
              <span
                role="img"
                aria-label={`${bar.label}: ${bar.value.toFixed(2)} of 4.00`}
                className={`mt-1 block overflow-hidden rounded-full bg-surface-2 ${strong ? "h-2.5" : "h-1.5"}`}
              >
                <span
                  className="block h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${(bar.value / MAX_GPA) * 100}%`, background: TONE_VAR[tone] }}
                />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const BREAKDOWN = "grid grid-cols-[2.5rem_minmax(0,1fr)_3.5rem_3.5rem_4.5rem] sm:grid-cols-[3rem_minmax(0,1fr)_4.5rem_4rem_4rem_5rem]";

/** Semester-wise mode: every counted semester with its GPA, the CGPA after it and the change. */
function BreakdownCard({ result }: { result: CgpaResult }) {
  const skipped = result.total - result.counted;
  return (
    <section aria-label="Semester breakdown" className={BOX}>
      <h2 className={BOX_HEADER}>Semester Breakdown</h2>
      <div className="text-[13px]">
        <div aria-hidden="true" className={`${BREAKDOWN} border-b border-line bg-surface-2/20 text-[11px] font-medium text-muted`}>
          <span className="py-1.5 text-center">#</span>
          <span className="border-l border-line px-3 py-1.5">Semester</span>
          <span className="hidden border-l border-line px-3 py-1.5 text-right sm:block">Credits</span>
          <span className="border-l border-line px-3 py-1.5 text-right">GPA</span>
          <span className="border-l border-line px-3 py-1.5 text-right">CGPA</span>
          <span className="border-l border-line px-3 py-1.5 text-right">Change</span>
        </div>
        <ul>
          {result.steps.map((s: CgpaStep) => {
            const tone = gpaTone(s.gpa) ?? "rose";
            return (
              <li key={s.id} className={`${BREAKDOWN} h-11 items-center border-b border-line last:border-0`}>
                <span className="text-center font-medium tabular-nums text-muted">{s.number}</span>
                <span className="flex items-center self-stretch truncate border-l border-line px-3 font-medium" title={s.label}>
                  <span className="truncate">{s.label}</span>
                </span>
                <span className="hidden items-center justify-end self-stretch border-l border-line px-3 tabular-nums text-muted sm:flex">
                  {formatMarks(s.credits)}
                </span>
                <span className={`flex items-center justify-end self-stretch border-l border-line px-3 font-semibold tabular-nums ${TONE_CLASS[tone].text}`}>
                  {s.gpa.toFixed(2)}
                </span>
                <span className="flex items-center justify-end self-stretch border-l border-line px-3 font-semibold tabular-nums">
                  {s.cgpa.toFixed(2)}
                </span>
                <span className="flex items-center justify-end self-stretch border-l border-line px-3 tabular-nums">
                  {s.change === null ? (
                    <span className="text-muted">-</span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                        isFlat(s.change) ? "text-muted" : s.change > 0 ? "text-ok" : "text-err"
                      }`}
                    >
                      {!isFlat(s.change) && <Icon name={s.change > 0 ? "arrowUp" : "arrowDown"} size={12} />}
                      {formatChange(s.change)}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        {skipped > 0 && (
          <p className="border-t border-line px-4 py-2 text-xs text-muted">
            {skipped} {skipped === 1 ? "semester is" : "semesters are"} left out until both boxes are filled in correctly.
          </p>
        )}
      </div>
    </section>
  );
}

/** The formula with the student's own numbers, so they can check it by hand. */
function WorkingCard({ result }: { result: CgpaResult }) {
  return (
    <section aria-label="How it's worked out" className={BOX}>
      <h2 className={BOX_HEADER}>How It&apos;s Worked Out</h2>
      <div className="space-y-2 px-4 py-4 text-[13px]">
        <p className="text-muted">
          CGPA = (credit hours × GPA, added up) ÷ (all credit hours)
          {result.mode === "quick" && ". Your CGPA so far counts as one block of credit hours."}
        </p>
        <p className="break-words rounded-lg bg-surface-2/50 px-3 py-2.5 font-mono text-[13px] leading-relaxed tabular-nums">
          {result.formula}
        </p>
      </div>
    </section>
  );
}

/**
 * Results under the entry card, same width: CGPA ring and details side by side, then a chart
 * (comparison bars in quick mode, the trend in semester-wise mode), the breakdown and the working.
 */
export function CgpaResults({ result }: { result: CgpaResult }) {
  const hasData = result.steps.length > 0;
  return (
    <div className={`mx-auto w-full space-y-4 ${CGPA_MAIN_WIDTH}`}>
      <div className="grid items-stretch gap-4 sm:grid-cols-2">
        <CgpaCard result={result} />
        <DetailsCard result={result} />
      </div>

      {hasData && result.mode === "quick" && <ComparisonCard result={result} />}

      {hasData && result.mode === "semesters" && (
        <>
          <section aria-label="Trend" className={`${BOX} p-4`}>
            <TrendChart points={result.steps} />
          </section>
          <BreakdownCard result={result} />
        </>
      )}

      {hasData && <WorkingCard result={result} />}
    </div>
  );
}
