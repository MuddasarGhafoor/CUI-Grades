"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { SEND, canSend, sendResults, sendWouldReplace, type SendFrom } from "@/lib/send";
import { useAppData } from "@/lib/store";
import { useIsClient } from "@/lib/use-is-client";

const ARMED = "border border-err/60 bg-err/10";

/**
 * "Send to GPA" / "Send to CGPA", in the page header before Save Image: copies this page's results
 * to the next page and opens it. Disabled until there is something to send.
 * When the next page already has something typed in, the first click asks ("Send to GPA?") and
 * a second click within 3 seconds replaces it, like Clear and Delete.
 */
export function SendButton({ from }: { from: SendFrom }) {
  const isClient = useIsClient();
  const data = useAppData();
  const router = useRouter();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(timer);
  }, [armed]);

  if (!isClient) return null;
  const ready = canSend(from, data);
  const replace = sendWouldReplace(from, data);
  const { label, href, page, title } = SEND[from];

  function send() {
    if (replace && !armed) {
      setArmed(true);
      return;
    }
    setArmed(false);
    sendResults(from);
    router.push(href);
  }

  return (
    <button
      type="button"
      onClick={send}
      onBlur={() => setArmed(false)}
      disabled={!ready}
      title={armed ? `Click again to replace what's on the ${page} page` : replace ? `${title}, replacing what's there` : title}
      className={armed ? `${buttonClass("danger", "sm")} ${ARMED}` : buttonClass("secondary", "sm")}
    >
      {armed ? `${label}?` : label}
      {!armed && <Icon name="arrowRight" size={14} />}
    </button>
  );
}
