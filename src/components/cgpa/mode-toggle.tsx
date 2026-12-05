"use client";

import type { CgpaMode } from "@/lib/types";

const MODES: { value: CgpaMode; label: string; hint: string }[] = [
  { value: "quick", label: "Quick", hint: "Your CGPA so far plus this semester" },
  { value: "semesters", label: "Semester-wise", hint: "Every semester one by one" },
];

/** Two-way switch at the top of the entry card. Each mode keeps its own numbers. */
export function ModeToggle({ mode, onChange }: { mode: CgpaMode; onChange: (mode: CgpaMode) => void }) {
  return (
    <div role="group" aria-label="How to enter your semesters" className="inline-flex rounded-lg border border-line bg-surface-2/50 p-0.5">
      {MODES.map((m) => {
        const active = m.value === mode;
        return (
          <button
            key={m.value}
            type="button"
            aria-pressed={active}
            title={m.hint}
            onClick={() => onChange(m.value)}
            className={`h-7 rounded-md px-3 text-[13px] font-medium transition-colors ${
              active ? "bg-surface text-tone-violet shadow-[inset_0_0_0_1px_var(--line-strong)]" : "text-muted hover:text-fg"
            }`}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
