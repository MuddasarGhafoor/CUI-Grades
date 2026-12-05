"use client";

import { ConfirmButton } from "@/components/ui/confirm-button";
import { Icon } from "@/components/ui/icons";
import { cgpaResult } from "@/lib/cgpa";
import { addSemester, resetCgpa, setCgpaMode, useAppData } from "@/lib/store";
import { useIsClient } from "@/lib/use-is-client";
import { CgpaResults } from "./cgpa-results";
import { CGPA_MAIN_WIDTH } from "./layout";
import { ModeToggle } from "./mode-toggle";
import { QuickEntry } from "./quick-entry";
import { SemesterTable } from "./semester-table";

/**
 * CGPA page: standalone, saved in the browser. One entry card with two modes
 * (Quick, or Semester-wise), and the results cards underneath, all in one centred column.
 */
export function CgpaApp() {
  const isClient = useIsClient();
  const data = useAppData();

  if (!isClient) {
    return <div aria-hidden="true" className={`card mx-auto h-72 w-full ${CGPA_MAIN_WIDTH}`} />;
  }

  const { cgpa } = data;
  const result = cgpaResult(cgpa);
  const semesterWise = cgpa.mode === "semesters";

  return (
    <div className="space-y-4">
      <section aria-label="Your semesters" className={`card mx-auto w-full overflow-hidden ${CGPA_MAIN_WIDTH}`}>
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
          <ModeToggle mode={cgpa.mode} onChange={setCgpaMode} />
          <div className="flex items-center gap-1">
            {semesterWise && (
              <span className="mr-1 hidden text-xs text-muted sm:inline">
                {cgpa.semesters.length} {cgpa.semesters.length === 1 ? "Semester" : "Semesters"}
              </span>
            )}
            {/* Keyed by mode so switching modes never leaves it armed. Resets only the mode on screen. */}
            <ConfirmButton
              key={cgpa.mode}
              label="Reset"
              confirmLabel="Reset?"
              variant="quiet-danger"
              onConfirm={() => resetCgpa(cgpa.mode)}
            />
            {semesterWise && (
              <>
                <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line-strong" />
                <button
                  type="button"
                  onClick={addSemester}
                  aria-label="Add semester"
                  title="Add semester"
                  className="grid size-8 place-items-center rounded-md text-tone-violet transition-colors hover:bg-tone-violet/10"
                >
                  <Icon name="plus" size={17} />
                </button>
              </>
            )}
          </div>
        </header>

        {semesterWise ? <SemesterTable semesters={cgpa.semesters} /> : <QuickEntry quick={cgpa.quick} />}
      </section>

      <CgpaResults result={result} />
    </div>
  );
}
