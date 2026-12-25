import { useEffect, useMemo, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { formatCredits } from "@/lib/format";
import { hasRecords, makeLink, recordsIn } from "@/lib/share";
import { useAppData } from "@/lib/store";
import type { Records } from "@/lib/types";
import { QrCode, QrPlaceholder } from "./qr-code";
import { recordParts } from "./record-parts";

type TickProps = {
  label: string;
  note: string;
  checked: boolean;
  /** Some, but not all, of the rows under it are ticked. */
  partly?: boolean;
  /** A row that belongs to the one above it. */
  nested?: boolean;
  onChange: (checked: boolean) => void;
};

function Tick({ label, note, checked, partly = false, nested = false, onChange }: TickProps) {
  return (
    <label
      className={`flex min-h-9 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-surface-2/60 ${nested ? "ml-7" : "font-medium"}`}
    >
      <input
        type="checkbox"
        checked={checked}
        ref={(box) => {
          if (box) box.indeterminate = partly;
        }}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 shrink-0 accent-accent"
      />
      <span className="min-w-0 flex-1 truncate text-[13px]">{label}</span>
      <span className="shrink-0 text-xs font-normal text-muted tabular-nums">{note}</span>
    </label>
  );
}

/**
 * Pick records (everything is ticked at first) and get a link and a QR code for them. Both
 * follow the ticks straight away. The link holds the records themselves; see lib/share.ts.
 */
export function ShareCard() {
  const data = useAppData();
  const all = useMemo(() => recordsIn(data), [data]);
  /** What the student unticked: subject ids, "gpaCourses" and "cgpa". */
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const [link, setLink] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState<"no" | "yes" | "blocked">("no");

  const picked = useMemo<Records>(() => {
    const courses = all.courses?.filter((c) => !off.has(c.id));
    return {
      courses: courses?.length ? courses : undefined,
      gpaCourses: off.has("gpaCourses") ? undefined : all.gpaCourses,
      cgpa: off.has("cgpa") ? undefined : all.cgpa,
    };
  }, [all, off]);

  useEffect(() => {
    if (!hasRecords(picked)) return;
    let current = true;
    makeLink(picked).then(
      (url) => current && setLink(url),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [picked]);

  useEffect(() => {
    if (copied !== "yes") return;
    const timer = setTimeout(() => setCopied("no"), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  function tick(keys: string[], on: boolean) {
    const next = new Set(off);
    for (const key of keys) {
      if (on) next.delete(key);
      else next.add(key);
    }
    setOff(next);
    setCopied("no");
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("blocked");
    }
  }

  async function send() {
    if (!link) return;
    try {
      await navigator.share({ title: "My CUI-Grades records", url: link });
    } catch {
      // Closed without sending. Nothing to do.
    }
  }

  if (!hasRecords(all)) {
    return (
      <SectionCard title="Share Records">
        <p className="text-[13px] text-muted">
          Nothing to share yet. Fill in some marks, a GPA or a CGPA in this browser and they show up here.
        </p>
      </SectionCard>
    );
  }

  const somePicked = hasRecords(picked);
  const ready = somePicked && link !== null;

  return (
    <SectionCard title="Share Records" description="Tick what to share, then send the link or scan the code with your other phone.">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_22rem]">
        <div role="group" aria-label="Records to share" className="-mx-2 -my-1">
          {recordParts(all).map((part) => {
            const keys = part.key === "courses" ? all.courses!.map((c) => c.id) : [part.key];
            const on = keys.filter((key) => !off.has(key)).length;
            return (
              <div key={part.key}>
                <Tick
                  label={part.title}
                  note={part.result ?? part.amount}
                  checked={on === keys.length}
                  partly={on > 0 && on < keys.length}
                  onChange={(checked) => tick(keys, checked)}
                />
                {part.key === "courses" &&
                  all.courses!.map((c) => (
                    <Tick
                      key={c.id}
                      nested
                      label={c.name.trim() || "Untitled Subject"}
                      note={formatCredits(c.theoryCredits + c.labCredits)}
                      checked={!off.has(c.id)}
                      onChange={(checked) => tick([c.id], checked)}
                    />
                  ))}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {ready ? (
            <QrCode text={link} />
          ) : (
            <QrPlaceholder>
              {!somePicked
                ? "Tick something to share."
                : failed && "This browser is too old to make a share link. Update it and try again."}
            </QrPlaceholder>
          )}
          {/* On a phone the link is what you need first, so the buttons sit above the code there. */}
          <div className="order-first flex gap-2 md:order-none">
            <button type="button" onClick={copy} disabled={!ready} className={`flex-1 ${buttonClass("primary")}`}>
              {copied === "yes" ? "Copied" : "Copy Link"}
            </button>
            {typeof navigator.share === "function" && (
              <button type="button" onClick={send} disabled={!ready} className={`flex-1 ${buttonClass("secondary")}`}>
                Send Link
              </button>
            )}
          </div>
          {copied === "blocked" && ready && (
            <input
              readOnly
              autoFocus
              aria-label="Share link, copy it from here"
              value={link}
              onFocus={(e) => e.target.select()}
              className="field w-full"
            />
          )}
          <p className="text-center text-xs text-muted">
            Anyone with the link can see these records. If you change them later, share a new link.
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
