import { useState } from "react";
import { buttonClass } from "@/components/ui/button";

/** A box to paste a share link into. Opening it only changes the address: the page reads the records from there. */
export function OpenLinkForm() {
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const code = /#[\w-]+/.exec(text)?.[0];
        if (code) window.location.hash = code;
        else setBad(true);
      }}
    >
      <div className="flex gap-2">
        <input
          autoComplete="off"
          aria-label="Share link"
          placeholder="Paste the link here"
          value={text}
          aria-invalid={bad || undefined}
          onChange={(e) => {
            setText(e.target.value);
            setBad(false);
          }}
          className={`field min-w-0 flex-1 ${bad ? "border-err" : ""}`}
        />
        <button type="submit" disabled={text.trim() === ""} className={buttonClass("primary")}>
          Open
        </button>
      </div>
      {bad && <p className="mt-1.5 text-xs text-err">That isn&apos;t a CUI-Grades share link.</p>}
    </form>
  );
}
