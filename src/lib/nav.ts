import type { Tone } from "./tones";

/** The source code, linked from the GitHub icon in the navbar. */
export const REPO_URL = "https://github.com/MuddasarGhafoor/CUI-Grades";

/** Who made the site, credited in the footer and the page metadata. */
export const AUTHOR = { name: "Muddasar Ali Ghafoor", url: "https://muddasar-ali.vercel.app" };

export type NavItem = {
  href: string;
  /** Colour of this area: navbar underline, page header mark, hero word and card. */
  tone: Tone;
  /** Navbar label on wider screens. */
  label: string;
  /** Navbar label in the narrow mobile row. */
  shortLabel: string;
  /** Short name shown large in the home page hero. */
  name: string;
  /** Full name, used on the home page cards. */
  title: string;
  description: string;
};

/** The three main pages, shown in the middle of the navbar. */
export const CALCULATORS: NavItem[] = [
  {
    href: "/internal-marks",
    tone: "teal",
    label: "Internal Marks",
    shortLabel: "Internal",
    name: "Marks",
    title: "Internal Marks Calculator",
    description: "Quizzes, assignments and midterms for each subject, theory and lab.",
  },
  {
    href: "/gpa-calculator",
    tone: "blue",
    label: "GPA Calculator",
    shortLabel: "GPA",
    name: "GPA",
    title: "GPA Calculator",
    description: "Semester GPA from each course's grade and credit hours.",
  },
  {
    href: "/cgpa-calculator",
    tone: "violet",
    label: "CGPA Calculator",
    shortLabel: "CGPA",
    name: "CGPA",
    title: "CGPA Calculator",
    description: "Overall CGPA from your CGPA so far, or semester by semester from the portal's list.",
  },
];

/** Moves records between devices. An icon button on the right of the navbar. */
export const SHARE: NavItem = {
  href: "/share",
  tone: "green",
  label: "Share",
  shortLabel: "Share",
  name: "Share",
  title: "Share",
  description: "Move your records to another phone, laptop or account with a link or QR code.",
};

/** Shown as an icon button on the right of the navbar. */
export const GUIDE: NavItem = {
  href: "/guide",
  tone: "amber",
  label: "Guide",
  shortLabel: "Guide",
  name: "Guide",
  title: "Guide",
  description: "The CUI grade scale, how marks, GPA and CGPA are worked out, and keyboard shortcuts.",
};
