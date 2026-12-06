import { rowLabel } from "../assessments";
import { courseResult, creditShare, type PartResult } from "../calc";
import { formatMarks } from "../format";
import { gradeTone } from "../tones";
import type { AppData, Mark } from "../types";
import type { ExportDoc, ExportRow } from "./doc";

/** "8/10", or "-/10" for a box not filled in yet. */
const markText = (mark: Mark) => `${mark.obtained.trim() || "-"}/${mark.total}`;

/**
 * The Internal Marks page's export, for the subject on screen: the course's marks, the GPA they
 * give and the credit hours, then every assessment with its marks, score and weight, and each
 * part's total. Uses the Internal Marks page's data only.
 */
export function buildInternalExport(data: AppData): ExportDoc {
  const course = data.courses.find((c) => c.id === data.activeCourseId) ?? data.courses[0];
  const result = course ? courseResult(course, data.settings.gradeScale) : null;
  const parts = result ? [result.theory, result.lab].filter((p): p is PartResult => p !== null) : [];
  const both = parts.length > 1;
  const share = (part: PartResult) => creditShare(part.credits, result?.credits ?? 0);
  const shareMarks = (part: PartResult) => formatMarks((part.marks * share(part)) / 100);

  const theory = result?.theory ?? null;
  const lab = result?.lab ?? null;
  const grade = result?.grade ?? null;
  // The same three figures as the page's cards: the course's marks, the GPA they give, and credits.
  const stats: ExportDoc["stats"] = [
    {
      label: "Marks",
      value: result?.started ? formatMarks(result.marks) : "-",
      // Short enough to fit the image's stat card without an ellipsis.
      note: grade ? `Of 100 · rounds to ${grade.roundedPercent}%` : "Out of 100",
      tone: "teal",
    },
    {
      label: "GPA",
      value: grade ? grade.points.toFixed(2) : "-",
      note: grade ? `Grade ${grade.letter} · out of 4.00` : "Out of 4.00",
      tone: grade ? (gradeTone(grade.letter) ?? "rose") : "blue",
    },
    {
      label: "Credit Hours",
      value: course ? `${course.theoryCredits}+${course.labCredits}` : "-",
      note: both ? "Theory + Lab" : theory ? "Theory only" : "Lab only",
      tone: "violet",
    },
  ];

  const rows: ExportRow[] = parts.flatMap((part) => {
    const name = part.part === "theory" ? "Theory" : "Lab";
    // A list with no boxes (quizzes or assignments set to 0) counts for nothing, so it is left out.
    const shown = part.components.filter((c) => c.boxes > 0);
    const lines: ExportRow[] = shown.map((c, i) => {
      const value = course?.marks[c.def.key];
      const marks = Array.isArray(value) ? value : value ? [value] : [];
      return {
        cells: [
          { text: i === 0 ? name : "", strong: true },
          { text: rowLabel(c.def) },
          { text: marks.map(markText).join(", "), muted: true },
          c.marks === null ? { text: "-", muted: true } : { text: `${formatMarks(c.marks)}%`, strong: true },
          { text: `${c.weight}%`, muted: true },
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
    ready: result?.started ?? false,
    generatedAt: new Date(),
  };
}
