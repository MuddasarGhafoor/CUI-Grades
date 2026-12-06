import { Logo } from "@/components/brand/logo";
import { AUTHOR } from "@/lib/nav";
import { ContactEmail } from "./contact-email";

/**
 * Two rows on wider screens: logo and the contact line, then the credit and the disclaimer.
 * Phones stack all four.
 */
export function Footer() {
  return (
    <footer className="border-t border-line print:hidden">
      <div className="mx-auto grid w-[90%] gap-x-8 gap-y-3 py-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <Logo />
        <p className="text-[13px] text-muted sm:text-right">
          Found a bug or want a feature? <ContactEmail />
        </p>
        <p className="text-xs text-muted">
          Made by{" "}
          <a
            href={AUTHOR.url}
            target="_blank"
            rel="author noopener"
            className="font-medium text-fg underline-offset-4 hover:underline"
          >
            {AUTHOR.name}
          </a>
        </p>
        <p className="text-xs text-muted sm:text-right">
          Unofficial student tool. Not affiliated with COMSATS University Islamabad.
        </p>
      </div>
    </footer>
  );
}
