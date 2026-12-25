import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { buttonClass } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { SectionCard } from "@/components/ui/section-card";
import { quickStarted } from "@/lib/entries";
import { listOf } from "@/lib/format";
import { recordsIn, saveRecords } from "@/lib/share";
import { GPA_DEFAULT_NAME, useAppData } from "@/lib/store";
import type { Records } from "@/lib/types";
import { recordParts } from "./record-parts";

/** Names of subjects or GPA courses that are both here and in the link. */
function namesInBoth(mine: Records, theirs: Records): string[] {
  const key = (name: string) => name.trim().toLowerCase();
  const both = (["courses", "gpaCourses"] as const).flatMap((part) => {
    const here = new Set(mine[part]?.map((c) => key(c.name)));
    return (theirs[part] ?? []).filter((c) => here.has(key(c.name)) && c.name !== GPA_DEFAULT_NAME).map((c) => c.name.trim());
  });
  return [...new Set(both)];
}

function Choice({ title, children, action }: { title: string; children: React.ReactNode; action: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div>
        <h3 className="text-[13px] font-semibold">{title}</h3>
        <p className="mt-0.5 text-[13px] text-muted">{children}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}

/** What an opened share link holds, and what to do with it: add it to what is here, or replace that. */
export function ReceivedRecords({ records, onCancel }: { records: Records; onCancel: () => void }) {
  const router = useRouter();
  const data = useAppData();
  /** What this browser has in the same parts. Parts that aren't in the link are never touched. */
  const mine = useMemo<Records>(() => {
    const all = recordsIn(data);
    return {
      courses: records.courses && all.courses,
      gpaCourses: records.gpaCourses && all.gpaCourses,
      cgpa: records.cgpa && all.cgpa,
    };
  }, [data, records]);
  const here = listOf(recordParts(mine).map((part) => part.amount));
  const twice = namesInBoth(mine, records);
  const quickStays = mine.cgpa && records.cgpa && quickStarted(mine.cgpa.quick) && quickStarted(records.cgpa.quick);

  function save(how: "add" | "replace") {
    saveRecords(records, how);
    // replace, not push: going back must not bring up the link and save its records a second time.
    router.replace(records.courses ? "/internal-marks" : records.gpaCourses ? "/gpa-calculator" : "/cgpa-calculator");
  }

  return (
    <SectionCard
      title="Records in This Link"
      description="Nothing is saved until you choose below."
      bodyClassName=""
      actions={
        <button type="button" onClick={onCancel} className={buttonClass("ghost", "sm")}>
          Cancel
        </button>
      }
    >
      <ul className="divide-y divide-line px-4">
        {recordParts(records).map((part) => (
          <li key={part.key} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="text-[13px] font-medium">{part.title}</p>
              {part.key === "courses" && (
                <p className="mt-0.5 text-[13px] break-words text-muted">
                  {records.courses!.map((c) => c.name.trim() || "Untitled Subject").join(", ")}
                </p>
              )}
            </div>
            <p className="shrink-0 text-right text-[13px] text-muted">
              {part.amount}
              {part.result && <span className="ml-2 font-semibold text-fg tabular-nums">{part.result}</span>}
            </p>
          </li>
        ))}
      </ul>

      {here ? (
        <>
          <p className="border-t border-line bg-surface-2/50 px-4 py-3 text-[13px]">
            This browser already has <strong className="font-semibold">{here}</strong>.
          </p>
          <Choice
            title="Add"
            action={
              <button type="button" onClick={() => save("add")} className={buttonClass("primary")}>
                Add to Mine
              </button>
            }
          >
            Keeps yours and puts these after them.
            {twice.length > 0 &&
              ` ${listOf(twice)} ${twice.length === 1 ? "is" : "are"} in both, so you would see ${twice.length === 1 ? "it" : "them"} twice.`}
            {quickStays && " CGPA Quick mode holds one set of numbers, so yours stay there."}
          </Choice>
          <Choice title="Replace" action={<ConfirmButton variant="danger" label="Replace Mine" onConfirm={() => save("replace")} />}>
            Deletes your {here}, then saves these. This can&apos;t be undone.
          </Choice>
        </>
      ) : (
        <div className="flex justify-end border-t border-line px-4 py-3">
          <button type="button" onClick={() => save("add")} className={buttonClass("primary")}>
            Save to This Browser
          </button>
        </div>
      )}
    </SectionCard>
  );
}
