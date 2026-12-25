"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SectionCard } from "@/components/ui/section-card";
import { leaveLink, openLink } from "@/lib/share";
import type { Records } from "@/lib/types";
import { OpenLinkForm } from "./open-link-form";
import { ReceivedRecords } from "./received-records";
import { ShareCard } from "./share-card";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The part of the address after "#", where a share link keeps its records. Null until the page is ready. */
const useHash = () =>
  useSyncExternalStore<string | null>(
    subscribeHash,
    () => window.location.hash,
    () => null,
  );

/**
 * The Share page. Normally two cards: share records from here, and open a link from another
 * device. Reached through a share link, it shows what is in the link instead.
 */
export function ShareApp() {
  const hash = useHash();
  const [opened, setOpened] = useState<{ hash: string; records: Records | null } | null>(null);

  useEffect(() => {
    if (!hash) return;
    let current = true;
    openLink(hash).then((records) => current && setOpened({ hash, records }));
    return () => {
      current = false;
    };
  }, [hash]);

  if (hash === null || (hash !== "" && opened?.hash !== hash)) {
    return <div className="card h-64 animate-pulse" aria-hidden="true" />;
  }
  if (hash !== "" && opened?.records) {
    return (
      <div className="max-w-3xl">
        <ReceivedRecords key={hash} records={opened.records} onCancel={leaveLink} />
      </div>
    );
  }
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <ShareCard />
      <SectionCard
        title="Open a Link"
        description="Bring records here from another device."
        className={hash === "" ? "" : "order-first xl:order-none"}
      >
        {hash !== "" && (
          <p role="alert" className="mb-3 rounded-lg bg-err/10 px-3 py-2 text-[13px] text-err">
            That link can&apos;t be read. It was probably cut short when it was copied or sent. Copy the whole link again, or make
            a new one.
          </p>
        )}
        <OpenLinkForm key={hash} />
        <ol className="mt-4 list-decimal space-y-1 pl-4 text-[13px] text-muted">
          <li>Open this page on the device that has your records.</li>
          <li>Copy the link and send it to yourself.</li>
          <li>Paste it here, then choose to add the records or replace yours.</li>
        </ol>
      </SectionCard>
    </div>
  );
}
