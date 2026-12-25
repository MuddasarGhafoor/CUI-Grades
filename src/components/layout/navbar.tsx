"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Icon, type IconName } from "@/components/ui/icons";
import { CALCULATORS, GUIDE, REPO_URL, SHARE, type NavItem } from "@/lib/nav";
import { leaveLink } from "@/lib/share";
import { TONE_CLASS, type Tone } from "@/lib/tones";
import { ThemeToggle } from "./theme-toggle";

/** Line under a nav link: the page's own colour when active, grows in on hover otherwise. */
function Underline({ active, tone }: { active: boolean; tone: Tone }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-x-3 -bottom-px h-0.5 origin-center rounded-full transition-[scale,background-color] duration-200 ${
        active ? `scale-x-100 ${TONE_CLASS[tone].bg}` : "scale-x-0 bg-line-strong group-hover:scale-x-100"
      }`}
    />
  );
}

/** A page shown as an icon on the right. It takes the page's own colour when active. */
function IconLink({ item, icon, active, onClick }: { item: NavItem; icon: IconName; active: boolean; onClick?: () => void }) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-label={item.label}
      title={item.label}
      aria-current={active ? "page" : undefined}
      className={`grid size-9 place-items-center rounded-lg transition-colors ${
        active ? TONE_CLASS[item.tone].text : "text-muted hover:text-fg"
      }`}
    >
      <Icon name={icon} size={19} />
    </Link>
  );
}

/**
 * Three columns: logo on the far left, the three calculators centred,
 * and the share, Guide, GitHub and theme icons on the far right.
 */
export function Navbar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur-md print:hidden">
      <div className="mx-auto grid h-16 w-[90%] grid-cols-[1fr_auto_1fr] items-center gap-4">
        <Link
          href="/"
          aria-label="CUI-Grades home"
          className="flex items-center justify-self-start rounded-lg"
        >
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center md:flex">
          {CALCULATORS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-16 items-center px-4 text-sm font-medium transition-colors ${
                  active ? TONE_CLASS[item.tone].text : "text-muted hover:text-fg"
                }`}
              >
                {item.label}
                <Underline active={active} tone={item.tone} />
              </Link>
            );
          })}
        </nav>

        <div className="col-start-3 flex items-center gap-1 justify-self-end">
          <IconLink item={SHARE} icon="share" active={isActive(SHARE.href)} onClick={isActive(SHARE.href) ? leaveLink : undefined} />
          <IconLink item={GUIDE} icon="book" active={isActive(GUIDE.href)} />
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source code on GitHub (opens in a new tab)"
            title="Source code on GitHub"
            className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:text-fg"
          >
            <Icon name="github" size={18} />
          </a>
          <ThemeToggle />
        </div>
      </div>

      <nav aria-label="Main" className="flex items-center border-t border-line md:hidden">
        {CALCULATORS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group relative flex h-10 flex-1 items-center justify-center text-sm font-medium transition-colors ${
                active ? TONE_CLASS[item.tone].text : "text-muted hover:text-fg"
              }`}
            >
              {item.shortLabel}
              <Underline active={active} tone={item.tone} />
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
