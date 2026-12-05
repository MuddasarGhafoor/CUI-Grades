"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { buildCgpaExport } from "@/lib/export/cgpa-doc";
import type { ExportDoc } from "@/lib/export/doc";
import { buildGpaExport } from "@/lib/export/gpa-doc";
import { downloadBlob, renderResultImage } from "@/lib/export/image";
import { buildInternalExport } from "@/lib/export/internal-doc";
import { getData, useAppData } from "@/lib/store";
import type { AppData } from "@/lib/types";
import { useIsClient } from "@/lib/use-is-client";

export type ExportPage = "internal" | "gpa" | "cgpa";

/** Each page exports only its own data. */
export const EXPORTS: Record<ExportPage, { build: (data: AppData) => ExportDoc; filename: string; shareTitle: string }> = {
  internal: { build: buildInternalExport, filename: "cui-grades-internal-marks.png", shareTitle: "My internal marks" },
  gpa: { build: buildGpaExport, filename: "cui-grades-gpa-result.png", shareTitle: "My semester result" },
  cgpa: { build: buildCgpaExport, filename: "cui-grades-cgpa-result.png", shareTitle: "My CGPA" },
};

/** "Save Image" and "Print or PDF" buttons for the Internal Marks, GPA and CGPA pages. */
export function ExportActions({ page }: { page: ExportPage }) {
  const isClient = useIsClient();
  const data = useAppData();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isClient) return null;
  const { build, filename, shareTitle } = EXPORTS[page];
  // Disabled until the page has something to show (a mark, a graded course, or a CGPA).
  const empty = !build(data).ready;

  async function saveImage() {
    setBusy(true);
    setError(null);
    try {
      const blob = await renderResultImage(build(getData()));
      const file = new File([blob], filename, { type: "image/png" });
      // On phones, open the share sheet (WhatsApp etc.). On desktop, just download.
      const phone = window.matchMedia("(pointer: coarse)").matches;
      if (phone && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: shareTitle });
      } else {
        downloadBlob(blob, filename);
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) {
        setError("Couldn't create the image. Try Print or PDF instead.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={saveImage}
          disabled={empty || busy}
          className={buttonClass("secondary", "sm")}
        >
          {busy ? "Creating Image…" : "Save Image"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          disabled={empty}
          className={buttonClass("secondary", "sm")}
        >
          Print or PDF
        </button>
      </div>
      {error && <p className="text-xs text-err">{error}</p>}
    </div>
  );
}
