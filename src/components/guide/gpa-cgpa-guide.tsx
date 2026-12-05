import { CGPA_RULE, GPA_FROM_CGPA_RULE } from "@/lib/cgpa";
import { TONE_CLASS, type Tone } from "@/lib/tones";

type Rule = {
  title: string;
  tone: Tone;
  intro: string;
  formula: string;
  example: string;
  note: string;
};

const RULES: Rule[] = [
  {
    title: "Semester GPA",
    tone: "blue",
    intro: "On the GPA page, each course's grade has a GPA on the scale above.",
    formula: "GPA = (credit hours × grade GPA, added up) ÷ (credit hours of graded courses)",
    example: "A in 3 CH, B+ in 4 CH: (3 × 4.00 + 4 × 3.33) ÷ 7 = 3.62",
    note: "Courses with no grade yet are left out until you pick one.",
  },
  {
    title: "CGPA",
    tone: "violet",
    intro: "Each semester's GPA counts as much as its credit hours.",
    formula: CGPA_RULE,
    example: "88 CH at 3.20, then 19 CH at 3.80: (88 × 3.20 + 19 × 3.80) ÷ 107 = 3.31",
    note: "Quick mode counts your CGPA so far as one block of credit hours, then adds this semester.",
  },
  {
    title: "GPA From the Portal's CGPA List",
    tone: "teal",
    intro:
      "The portal lists only your CGPA after each semester. In Semester-wise mode, type those with each semester's credit hours and every GPA is worked out.",
    formula: GPA_FROM_CGPA_RULE,
    example: "S1 17 CH, CGPA 3.37. S2 18 CH, CGPA 3.21: (3.21 × 35 − 3.37 × 17) ÷ 18 = 3.06",
    note: "The portal rounds CGPA to 2 decimals, so a worked-out GPA can be a few hundredths off.",
  },
];

/** The sums behind the GPA and CGPA pages, each with a worked example. */
export function GpaCgpaGuide() {
  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {RULES.map((rule) => (
        <li key={rule.title} className="card flex flex-col gap-3 p-4 text-[13px]">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <span aria-hidden="true" className={`size-2 rounded-full ${TONE_CLASS[rule.tone].bg}`} />
            {rule.title}
          </h3>
          <p className="text-muted">{rule.intro}</p>
          <p className="rounded-lg bg-surface-2/50 px-3 py-2 font-medium">{rule.formula}</p>
          <p className="break-words font-mono text-xs leading-relaxed text-muted">{rule.example}</p>
          <p className="mt-auto text-xs text-muted">{rule.note}</p>
        </li>
      ))}
    </ul>
  );
}
