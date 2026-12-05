"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { useAppData } from "@/lib/store";

/**
 * A single compact row under the hero tagline: how many Internal Marks subjects are saved.
 * The GPA and CGPA pages are standalone, so nothing from them is shown here.
 * Renders nothing for first-time visitors, so the hero stays clean.
 */
export function SavedProgress() {
  const data = useAppData();
  if (data.courses.length === 0) return null;

  return (
    <section aria-label="Saved progress" className="mt-6 flex max-w-xl flex-col items-start gap-3 border-t border-line pt-5">
      <dl>
        <dt className="text-xs text-muted">Subjects</dt>
        <dd className="font-display text-2xl leading-tight tabular-nums text-tone-teal">{data.courses.length}</dd>
      </dl>
      <Link
        href="/internal-marks"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-fg"
      >
        Continue Where You Left Off <Icon name="arrowRight" size={15} />
      </Link>
    </section>
  );
}
