"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { COMPONENT_BY_KEY, MAX_BOXES, minBoxes, partnerOf, rowLabel, rowSingular, type ListDef } from "@/lib/assessments";
import { titleCase } from "@/lib/format";
import { addBox, removeBox } from "@/lib/store";
import type { Course } from "@/lib/types";

const BUTTON =
  "grid size-7 place-items-center rounded-md border border-line text-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted";
const ARMED = "grid size-7 place-items-center rounded-md border border-err/60 bg-err/10 text-[13px] font-semibold text-err";

/**
 * − and + at the end of a quiz or assignment row, for 0 up to 6 boxes (lab assignments from 1). A new box is out of the
 * same total as the last one. Removing a box that holds a mark asks first: the − turns into a
 * "?", and a second click within 3 seconds removes it. Both are out of the Tab order, so Tab moves
 * from one mark box to the next.
 */
export function BoxStepper({ course, def }: { course: Course; def: ListDef }) {
  const [armed, setArmed] = useState(false);
  const list = course.marks[def.key];
  const count = list.length;
  const atMin = count <= minBoxes(def.key, course.marks);
  const label = rowLabel(def);
  const singular = titleCase(rowSingular(def));
  const lastHasMark = (list.at(-1)?.obtained.trim() ?? "") !== "";

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(timer);
  }, [armed]);

  let removeTitle = lastHasMark ? `Remove ${singular} ${count} and its mark` : `Remove ${singular} ${count}`;
  if (count === 0) removeTitle = `No ${label.toLowerCase()} to remove`;
  else if (atMin) {
    // Quizzes and assignments share theory's 25%, so one of them always stays.
    // Lab assignments are the lab's whole 25%, so at least one always stays.
    const partner = partnerOf(def.key);
    removeTitle = partner
      ? `There are no ${rowLabel(COMPONENT_BY_KEY[partner]).toLowerCase()}, so keep at least one ${singular.toLowerCase()}`
      : `Keep at least one ${singular.toLowerCase()}`;
  }

  return (
    <span className="ml-auto flex shrink-0 items-center gap-1">
      <button
        type="button"
        tabIndex={-1}
        disabled={atMin}
        onClick={() => {
          if (lastHasMark && !armed) {
            setArmed(true);
            return;
          }
          setArmed(false);
          removeBox(course.id, def.key);
        }}
        onBlur={() => setArmed(false)}
        aria-label={armed ? `Click again to remove ${singular} ${count} and its mark` : removeTitle}
        title={armed ? `Click again to remove ${singular} ${count} and its mark` : removeTitle}
        className={armed ? ARMED : BUTTON}
      >
        {armed ? "?" : <Icon name="minus" size={14} />}
      </button>
      <button
        type="button"
        tabIndex={-1}
        disabled={count >= MAX_BOXES}
        onClick={() => addBox(course.id, def.key)}
        aria-label={count >= MAX_BOXES ? `Up to ${MAX_BOXES} ${label.toLowerCase()}` : `Add ${singular} ${count + 1}`}
        title={count >= MAX_BOXES ? `Up to ${MAX_BOXES} ${label.toLowerCase()}` : `Add ${singular} ${count + 1}`}
        className={BUTTON}
      >
        <Icon name="plus" size={14} />
      </button>
    </span>
  );
}
