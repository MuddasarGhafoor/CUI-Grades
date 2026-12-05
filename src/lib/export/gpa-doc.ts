import { formatGpa, formatMarks } from "../format";
import { gpaPageResult } from "../gpa";
import { gradeTone } from "../tones";
import type { AppData } from "../types";
import type { ExportDoc } from "./doc";

/** The GPA page's export. Uses the GPA page's courses only. */
export function buildGpaExport(data: AppData): ExportDoc {
  const page = gpaPageResult(data.gpaCourses, data.settings.gradeScale);
  const graded = page.rows.filter((r) => r.band).length;
  const counted = formatMarks(page.gpa.credits);

  return {
    title: "Semester Result",
    tone: "teal",
    stats: [
      { label: "Semester GPA", value: formatGpa(page.gpa.gpa), note: `${counted} credit hours counted`, tone: "blue" },
      { label: "Courses", value: String(page.rows.length), note: `${graded} with a grade`, tone: "teal" },
      { label: "Credit Hours", value: formatMarks(page.totalCredits), note: `${counted} counted in the GPA`, tone: "violet" },
    ],
    tableTitle: "Courses",
    columns: [
      { label: "#", align: "center", width: 0.07 },
      { label: "Course", align: "left", width: 0.38 },
      { label: "Credits", align: "center", width: 0.13 },
      { label: "Percentage", align: "center", width: 0.17 },
      { label: "Grade", align: "center", width: 0.12 },
      { label: "GPA", align: "right", width: 0.13 },
    ],
    rows: page.rows.map(({ course, band, range }, i) => ({
      cells: [
        { text: String(i + 1), muted: true },
        { text: course.name, strong: true },
        { text: String(course.credits), muted: true },
        { text: range ? `${range}%` : "-", muted: true },
        band ? { text: band.letter, badge: true, tone: gradeTone(band.letter) ?? "rose" } : { text: "N/A", muted: true },
        band ? { text: band.points.toFixed(2), strong: true } : { text: "-", muted: true },
      ],
    })),
    emptyText: "No courses yet.",
    ready: graded > 0,
    generatedAt: new Date(),
  };
}
