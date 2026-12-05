import { rowLabel } from "../assessments";
import { courseResult, creditShare, type PartResult } from "../calc";
import { formatMarks } from "../format";
import type { AppData, Mark } from "../types";
import type { ExportDoc, ExportRow, ExportStat, ExportTone } from "./doc";

/** "8/10", or "-/10" for a box not filled in yet. */
const markText = (mark: Mark) => `${mark.obtained.trim() || "-"}/${mark.total}`;

/**
 * The Internal Marks page's export, for the subject on screen: theory and lab marks out of 100
 * (and their share of the course when there are both), then every assessment with its marks,
 * score and weight. Uses the Internal Marks page's data only.
 */
export function buildInternalExport(data: AppData): ExportDoc {
  const course = data.courses.find((c) => c.id === data.activeCourseId) ?? data.courses[0];
  const result = course ? courseResult(course, data.settings.gradeScale) : null;
  const parts = result ? [result.theory, result.lab].filter((p): p is PartResult => p !== null) : [];
  const both = parts.length > 1;
  const share = (part: PartResult) => creditShare(part.credits, result?.credits ?? 0);
  const shareMarks = (part: PartResult) => formatMarks((part.marks * share(part)) / 100);

  const partStat = (label: "Theory" | "Lab", part: PartResult | null, tone: ExportTone): ExportStat => {
    if (!part) return { label, value: "-", note: `No ${label.toLowerCase()} part`, tone };
    const value = part.possible > 0 ? formatMarks(part.marks) : "-";
    const note = both && part.possible > 0 ? `Out of 100 · ${shareMarks(part)} of ${share(part)}` : "Out of 100";
    return { label, value, note, tone };
  };

  const theory = result?.theory ?? null;
  const lab = result?.lab ?? null;
  const stats: ExportDoc["stats"] = [
    partStat("Theory", theory, "blue"),
    partStat("Lab", lab, "violet"),
    {
      label: "Credit Hours",
      value: course ? `${course.theoryCredits}+${course.labCredits}` : "-",
      // Each part's share of the course is in its own card's note, so this stays short.
      note: both ? "Theory + Lab" : theory ? "Theory only" : "Lab only",
      tone: "teal",
    },
  ];

  const rows: ExportRow[] = parts.flatMap((part) => {
    const name = part.part === "theory" ? "Theory" : "Lab";
    const lines: ExportRow[] = part.components.map((c, i) => {
      const value = course?.marks[c.def.key];
      const marks = Array.isArray(value) ? value : value ? [value] : [];
      return {
        cells: [
          { text: i === 0 ? name : "", strong: true },
          { text: rowLabel(c.def) },
          { text: marks.map(markText).join(", "), muted: true },
          c.marks === null ? { text: "-", muted: true } : { text: `${formatMarks(c.marks)}%`, strong: true },
          { text: `${c.def.weight}%`, muted: true },
        ],
      };
    });
    lines.push({
      highlight: true,
      cells: [
        { text: "" },
        { text: `${name} Total`, strong: true },
        { text: "" },
        { text: part.possible > 0 ? `${formatMarks(part.marks)}%` : "-", strong: true, tone: "teal" },
        { text: "100%", strong: true },
      ],
    });
    return lines;
  });

  const tableNotes =
    both && theory && lab
      ? [
          `Theory counts ${share(theory)}% and lab ${share(lab)}% of the course, by credit hours: theory ${shareMarks(theory)}/${share(theory)}, lab ${shareMarks(lab)}/${share(lab)}.`,
        ]
      : [];

  const subject = course?.name.trim() || "Subject";
  return {
    title: "Internal Marks",
    tone: "teal",
    subtitle: subject,
    stats,
    tableTitle: subject,
    // Sized for the image: "Assignments", four marks like "9.5/10" and a score like "48.75%" all fit.
    columns: [
      { label: "Part", align: "left", width: 0.125 },
      { label: "Assessment", align: "left", width: 0.205 },
      { label: "Marks", align: "left", width: 0.425 },
      { label: "Score", align: "right", width: 0.135 },
      { label: "Weight", align: "right", width: 0.11 },
    ],
    rows,
    emptyText: "No marks yet.",
    tableNotes,
    ready: parts.some((p) => p.possible > 0),
    generatedAt: new Date(),
  };
}
