"use client";

import { useIsClient } from "@/lib/use-is-client";

/** Kept in two parts so the whole address never sits in the page's HTML for spam bots to collect. */
const USER = "muddasaralighafoor";
const DOMAIN = "gmail.com";
const SUBJECT = "CUI-Grades feedback";

/**
 * The contact address as a mailto link with the subject filled in. It appears once the page has
 * loaded in a browser; before that only "Email me" shows.
 */
export function ContactEmail() {
  const isClient = useIsClient();
  if (!isClient) return <span>Email me</span>;

  const address = `${USER}@${DOMAIN}`;
  return (
    <span>
      Email me at{" "}
      <a
        href={`mailto:${address}?subject=${encodeURIComponent(SUBJECT)}`}
        className="font-medium text-fg underline-offset-4 hover:underline"
      >
        {address}
      </a>
    </span>
  );
}
