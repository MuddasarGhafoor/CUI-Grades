"use client";

import { ConfirmButton } from "@/components/ui/confirm-button";
import { Icon } from "@/components/ui/icons";
import { PAGE_WIDTH, TABLE_SUMMARY_ROW } from "@/components/ui/page-layout";
import { gpaPageResult } from "@/lib/gpa";
import { addGpaCourse, resetGpaCourses, useAppData } from "@/lib/store";
import { useIsClient } from "@/lib/use-is-client";
import { GpaColumnsHeader, GpaCourseRow } from "./gpa-course-row";
import { GradingCard, SemesterGpaCard } from "./gpa-result";

/**
 * GPA page: its own courses (six to start with), saved in the browser. Besides the grade scale in
 * settings, the only link is "Send to GPA" on Internal Marks, which replaces the courses on request.
 * The courses card on its own row, then the grading table (with a bar under each course)
 * beside the semester GPA card, the two always the same height.
 */
export function GpaApp() {
  const isClient = useIsClient();
  const data = useAppData();

  if (!isClient) {
    return <div aria-hidden="true" className={`card h-72 ${PAGE_WIDTH}`} />;
  }

  const scale = data.settings.gradeScale;
  const result = gpaPageResult(data.gpaCourses, scale);

  return (
    <div className={`space-y-4 ${PAGE_WIDTH}`}>
      <section aria-label="Courses" className="card overflow-hidden">
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
          <h2 className="text-sm font-semibold">
            Courses
            <span className="ml-2 text-xs font-normal text-muted">{data.gpaCourses.length}</span>
          </h2>
          <div className="flex items-center gap-1">
            {/* Two clicks: the first arms it ("Reset?"), the second within 3 seconds resets. */}
            <ConfirmButton
              label="Reset"
              variant="quiet-danger"
              onConfirm={resetGpaCourses}
            />
            <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line-strong" />
            <button
              type="button"
              onClick={addGpaCourse}
              aria-label="Add course"
              title="Add course"
              className="grid size-8 place-items-center rounded-md text-tone-blue transition-colors hover:bg-tone-blue/10"
            >
              <Icon name="plus" size={17} />
            </button>
          </div>
        </header>

        <GpaColumnsHeader />
        {data.gpaCourses.map((course, index) => (
          <GpaCourseRow key={course.id} course={course} index={index} scale={scale} />
        ))}
        {data.gpaCourses.length === 0 && (
          <p className="px-4 py-6 text-center text-[13px] text-muted">No courses. Press + to add one.</p>
        )}
      </section>

      <div className={TABLE_SUMMARY_ROW}>
        <GradingCard result={result} />
        <SemesterGpaCard result={result} />
      </div>
    </div>
  );
}
