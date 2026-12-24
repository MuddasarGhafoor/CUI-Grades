"use client";

import { useState } from "react";
import { PAGE_WIDTH } from "@/components/ui/page-layout";
import { courseResult } from "@/lib/calc";
import { addSubject, moveCourse, setActiveCourse, useAppData } from "@/lib/store";
import { useIsClient } from "@/lib/use-is-client";
import { FinalTarget } from "./final-target";
import { PartCard } from "./part-card";
import { SubjectHeader } from "./subject-header";
import { SubjectSummary } from "./subject-summary";
import { SubjectTabs } from "./subject-tabs";

/**
 * Internal Marks page, at the same width as the GPA and CGPA pages. Never empty: there is
 * always at least one subject. Tabs, the subject card, Theory and Lab one under the other,
 * the result row, then the target.
 */
export function InternalMarksApp() {
  const isClient = useIsClient();
  const data = useAppData();
  // The subject just added with +, so its name box opens focused and ready to type over.
  const [justAdded, setJustAdded] = useState<string | null>(null);

  // Saved data only exists in the browser. Show a quiet placeholder until it is read.
  if (!isClient) {
    return <div aria-hidden="true" className={`card h-72 ${PAGE_WIDTH}`} />;
  }

  const { courses, settings } = data;
  const scale = settings.gradeScale;
  const active = courses.find((c) => c.id === data.activeCourseId) ?? courses[0];
  if (!active) return null;

  const result = courseResult(active, scale);
  // A grade on a tab only once every mark of that subject is in, so it never looks final too early.
  const letters = Object.fromEntries(
    courses.map((c) => {
      const r = courseResult(c, scale);
      return [c.id, r.complete ? r.grade?.letter : undefined];
    }),
  );

  return (
    <div className={`space-y-4 ${PAGE_WIDTH}`}>
      <SubjectTabs
        courses={courses}
        activeId={active.id}
        letters={letters}
        onSelect={(id) => {
          setActiveCourse(id);
          setJustAdded(null);
        }}
        onMove={moveCourse}
        onAdd={() => setJustAdded(addSubject().id)}
      />

      {/* Keyed by subject so the name box is fresh for each one (and focuses after +). */}
      <SubjectHeader key={`subject-${active.id}`} course={active} focusName={justAdded === active.id} />

      {result.theory && <PartCard course={active} part={result.theory} />}
      {result.lab && <PartCard course={active} part={result.lab} />}

      <SubjectSummary result={result} />

      <FinalTarget key={`target-${active.id}`} course={active} scale={scale} open={settings.targetOpen} />
    </div>
  );
}
