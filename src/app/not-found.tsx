import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { CALCULATORS } from "@/lib/nav";
import { TONE_CLASS } from "@/lib/tones";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false },
};

/** Any address that isn't a page: a short note and the three calculators to go to instead. */
export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-xl py-10 text-center">
      <p className="font-display text-6xl leading-none text-muted">404</p>
      <h1 className="mt-4 font-display text-2xl sm:text-3xl">Page Not Found</h1>
      <p className="mt-2 text-muted">That page doesn&apos;t exist. Pick a calculator instead.</p>

      <nav aria-label="Calculators" className="mt-8 flex flex-col gap-3 text-left">
        {CALCULATORS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`card group relative flex items-center justify-between gap-3 overflow-hidden rounded-l-none! px-5 py-3 pl-6 transition-colors duration-200 ${TONE_CLASS[item.tone].hoverBorder}`}
          >
            <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-[3px] ${TONE_CLASS[item.tone].bg}`} />
            <span className="font-semibold">{item.title}</span>
            <Icon name="arrowRight" size={16} className="text-muted transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </nav>

      <Link href="/" className="mt-6 inline-block text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
        Back to home
      </Link>
    </div>
  );
}
