import { Icon } from "@/components/ui/icons";
import { BOX, BOX_HEADER, SPLIT_ROW, THIRDS_ROW } from "@/components/ui/page-layout";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  MAX_GPA,
  cgpaRemark,
  formatChange,
  formatChangePercent,
  formatMargin,
  isFlat,
  type CgpaResult,
  type CgpaStep,
} from "@/lib/cgpa";
import { formatGpa, formatMarks } from "@/lib/format";
import { TONE_CLASS, TONE_VAR, gpaTone } from "@/lib/tones";
import { TrendChart, TrendLegend } from "./trend-chart";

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

const Muted = ({ children }: { children: React.ReactNode }) => <span className="font-normal text-muted">{children}</span>;
const Dash = () => <Muted>-</Muted>;

/** Big CGPA ring and the change since the step before. Semester-wise mode adds a short remark (quick mode shows it under the comparison bars). */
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
          <p className="text-xs text-muted">Fill in a row to see your CGPA</p>
        ) : result.change !== null && result.before !== null ? (
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted">
            <ChangeChip change={result.change} percent={result.changePercent} />
            from {formatGpa(result.before)}
          </p>
        ) : (
          <p className="text-xs text-muted">{needsMore}</p>
        )}

        {result.cgpa !== null && result.mode === "semesters" && (
          <p className="max-w-64 text-xs text-muted">{cgpaRemark(result.cgpa)}</p>
        )}
      </div>
    </section>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px]">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 truncate text-right font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

/** The numbers behind the CGPA, worded for the mode in use. */
function DetailsCard({ result }: { result: CgpaResult }) {
  const step = (id: string) => result.steps.find((s) => s.id === id) ?? null;
  const change = result.change !== null ? <ChangeChip change={result.change} percent={result.changePercent} /> : <Dash />;
  const credits = result.credits > 0 ? formatMarks(result.credits) : <Dash />;
  const withNote = (s: CgpaStep | null, note: (s: CgpaStep) => string) =>
    s ? (
      <>
        {s.gpa.toFixed(2)} <Muted>· {note(s)}</Muted>
      </>
    ) : (
      <Dash />
    );

  const rows =
    result.mode === "quick" ? (
      <>
        <DetailRow label="CGPA Before">{withNote(step("previous"), (s) => `${formatMarks(s.credits)} CH`)}</DetailRow>
        <DetailRow label="This Semester GPA">{withNote(step("current"), (s) => `${formatMarks(s.credits)} CH`)}</DetailRow>
        <DetailRow label="Total Credit Hours">{credits}</DetailRow>
        <DetailRow label="New CGPA">
          <span className="text-tone-violet">{formatGpa(result.cgpa)}</span>
        </DetailRow>
        <DetailRow label="Change">{change}</DetailRow>
      </>
    ) : (
      <>
        <DetailRow label="Semesters Counted">
          {result.counted} <Muted>of {result.total}</Muted>
        </DetailRow>
        <DetailRow label="Total Credit Hours">{credits}</DetailRow>
        <DetailRow label="Highest GPA">{withNote(result.best, (s) => s.label)}</DetailRow>
        <DetailRow label="Lowest GPA">{withNote(result.lowest, (s) => s.label)}</DetailRow>
        <DetailRow label="Last Change">{change}</DetailRow>
      </>
    );

  return (
    <section aria-label="Details" className={BOX}>
      <h2 className={BOX_HEADER}>Details</h2>
      <dl className="flex flex-1 flex-col justify-center divide-y divide-line">{rows}</dl>
    </section>
  );
}

/** Quick mode: CGPA before, this semester's GPA and the new CGPA as bars out of 4.00, then a short remark. */
function ComparisonCard({ result }: { result: CgpaResult }) {
  const value = (id: string) => result.steps.find((s) => s.id === id)?.gpa ?? null;
  const bars = [
    { id: "previous", label: "CGPA Before", value: value("previous") },
    { id: "current", label: "This Semester GPA", value: value("current") },
    { id: "new", label: "New CGPA", value: result.steps.length === 2 ? result.cgpa : null },
  ];

  return (
    <section aria-label="Comparison" className={BOX}>
      <h2 className={BOX_HEADER}>Comparison</h2>
      <ul className="space-y-4 px-4 py-4">
        {bars.map((bar) => {
          const tone = bar.value === null ? null : (gpaTone(bar.value) ?? "rose");
          const strong = bar.id === "new";
          return (
            <li key={bar.id}>
              <p className="flex items-baseline justify-between gap-3 text-xs">
                <span className={strong ? "font-semibold" : "text-muted"}>{bar.label}</span>
                <span className={`tabular-nums font-semibold ${tone ? TONE_CLASS[tone].text : "text-muted"}`}>
                  {bar.value === null ? "-" : bar.value.toFixed(2)}
                </span>
              </p>
              <span
                role="img"
                aria-label={bar.value === null ? `${bar.label}: not filled in` : `${bar.label}: ${bar.value.toFixed(2)} of 4.00`}
                className={`mt-1 block overflow-hidden rounded-full bg-surface-2 ${strong ? "h-2.5" : "h-1.5"}`}
              >
                <span
                  className="block h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${((bar.value ?? 0) / MAX_GPA) * 100}%`, background: tone ? TONE_VAR[tone] : undefined }}
                />
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-auto border-t border-line px-4 py-3 text-xs text-muted">
        {result.cgpa === null ? "Fill in a row to see where your CGPA stands." : cgpaRemark(result.cgpa)}
      </p>
    </section>
  );
}

/** Semester-wise mode: semester GPA and running CGPA as lines. */
function TrendCard({ result }: { result: CgpaResult }) {
  return (
    <section aria-label="Trend" className={BOX}>
      <header className={`flex items-center justify-between gap-3 ${BOX_HEADER}`}>
        <h2>Trend</h2>
        <TrendLegend />
      </header>
      <div className="flex flex-1 items-center px-4 py-4">
        {result.steps.length > 0 ? (
          <TrendChart points={result.steps} />
        ) : (
          <p className="w-full py-6 text-center text-[13px] text-muted">Your GPA and CGPA lines show up here.</p>
        )}
      </div>
    </section>
  );
}

const BREAKDOWN = "grid grid-cols-[2.5rem_minmax(0,1fr)_3.5rem_3.5rem_4.5rem] sm:grid-cols-[3rem_minmax(0,1fr)_4.5rem_4rem_4rem_5rem]";

/** Why some semesters aren't in the breakdown, in words that fit how they were typed. */
function leftOutNote(result: CgpaResult): string | null {
  const left = result.total - result.counted;
  if (left <= 0) return null;
  const semesters = `${left} ${left === 1 ? "semester is" : "semesters are"} left out`;
  if (result.input === "gpa") return `${semesters} until both boxes are filled in correctly.`;
  if (result.problem) return `${semesters}: counting stops at the semester whose numbers don't add up.`;
  return `${semesters}. Each semester's GPA needs the one before it, so they count from the top down.`;
}

/** Semester-wise mode: every counted semester with its GPA, the CGPA after it and the change. */
function BreakdownCard({ result }: { result: CgpaResult }) {
  const note = leftOutNote(result);
  return (
    <section aria-label="Semester breakdown" className={BOX}>
      <h2 className={BOX_HEADER}>Semester Breakdown</h2>
      <div className="flex flex-1 flex-col text-[13px]">
        <div aria-hidden="true" className={`${BREAKDOWN} border-b border-line bg-surface-2/20 text-[11px] font-medium text-muted`}>
          <span className="py-1.5 text-center">#</span>
          <span className="border-l border-line px-3 py-1.5">Semester</span>
          <span className="hidden border-l border-line px-3 py-1.5 text-right sm:block">Credits</span>
          <span className="border-l border-line px-3 py-1.5 text-right">GPA</span>
          <span className="border-l border-line px-3 py-1.5 text-right">CGPA</span>
          <span className="border-l border-line px-3 py-1.5 text-right">Change</span>
        </div>
        {result.steps.length === 0 && (
          <p className="m-auto px-4 py-6 text-center text-muted">No semesters counted yet.</p>
        )}
        <ul>
          {result.steps.map((s) => {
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
        {(note || result.margin !== null) && (
          <div className="mt-auto space-y-1 border-t border-line px-4 py-2 text-xs text-muted">
            {result.margin !== null && (
              <p>GPAs are worked out from your CGPAs, so each can be off by up to {formatMargin(result.margin)}.</p>
            )}
            {note && <p>{note}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

/** The rule in words, then the sums with the student's own numbers, so they can check them by hand. */
function WorkingCard({ result }: { result: CgpaResult }) {
  let rule: React.ReactNode;
  if (result.input === "cgpa") {
    rule = (
      <>
        <p className="text-muted">
          Your CGPA is an average over all your credit hours. Multiply the CGPA after a semester by all credit hours so
          far, take away the CGPA before it times the credit hours before it, and what is left belongs to that semester
          alone. Divide it by that semester&apos;s credit hours to get its GPA.
        </p>
        <p className="font-medium">
          GPA = (CGPA after × credit hours so far − CGPA before × credit hours before) ÷ this semester&apos;s credit hours
        </p>
        <p className="text-muted">
          The portal rounds every CGPA to 2 decimals, so a worked-out GPA can be a few hundredths off
          {result.margin !== null && ` (up to ${formatMargin(result.margin)} here)`}. The first semester&apos;s GPA is
          simply its CGPA.
        </p>
      </>
    );
  } else {
    rule = (
      <p className="text-muted">
        CGPA = (credit hours × GPA, added up) ÷ (all credit hours)
        {result.mode === "quick" && ". Your CGPA so far counts as one block of credit hours."}
      </p>
    );
  }

  return (
    <section aria-label="How it's worked out" className="card overflow-hidden">
      <h2 className={BOX_HEADER}>How It&apos;s Worked Out</h2>
      <div className="space-y-2 px-4 py-4 text-[13px]">
        {rule}
        {result.working.length > 0 ? (
          <div className="space-y-1 break-words rounded-lg bg-surface-2/50 px-3 py-2.5 font-mono text-[13px] leading-relaxed tabular-nums">
            {result.working.map((line, i) => (
              // Lines can repeat (same name and numbers), and they never reorder, so the index is a safe key.
              <p key={i}>{line}</p>
            ))}
          </div>
        ) : (
          <p className="rounded-lg bg-surface-2/50 px-3 py-2.5 text-muted">Your own numbers show up here once a row is filled in.</p>
        )}
      </div>
    </section>
  );
}

/**
 * Results under the entry card, at the same width.
 * Quick: details, comparison and CGPA in one row (same height), then the working.
 * Semester-wise: trend beside details, then the breakdown beside the CGPA (each pair the same height), then the working.
 */
export function CgpaResults({ result }: { result: CgpaResult }) {
  if (result.mode === "quick") {
    return (
      <>
        <div className={THIRDS_ROW}>
          <DetailsCard result={result} />
          <ComparisonCard result={result} />
          <CgpaCard result={result} />
        </div>
        <WorkingCard result={result} />
      </>
    );
  }
  return (
    <>
      <div className={SPLIT_ROW}>
        <TrendCard result={result} />
        <DetailsCard result={result} />
      </div>
      <div className={SPLIT_ROW}>
        <BreakdownCard result={result} />
        <CgpaCard result={result} />
      </div>
      <WorkingCard result={result} />
    </>
  );
}
