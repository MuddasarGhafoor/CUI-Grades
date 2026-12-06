<div align="center">

<img src="src/app/icon.svg" alt="CUI-Grades logo" width="72" height="72" />

# CUI-Grades

**Internal marks, semester GPA and CGPA for COMSATS students, worked out the way the handbook does it.**

Pre-filled totals, keyboard-first entry, a target grade planner and one-page exports.<br />
Free, private, and everything stays in your own browser.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-2dd4bf)](LICENSE)

[Features](#features) · [Screenshots](#screenshots) · [How grades are worked out](#how-grades-are-worked-out) · [Getting started](#getting-started) · [Deploy](#deploy-on-vercel)

</div>

<br />

<p align="center">
  <img src="docs/screenshots/home.png" alt="CUI-Grades home page in the dark theme" width="100%" />
</p>

> [!NOTE]
> CUI-Grades is an unofficial student project. It is not affiliated with or endorsed by COMSATS University Islamabad. Always confirm final results on the official portal.

## Features

### Calculators

| Page | What it does |
| --- | --- |
| **Internal Marks** | Quizzes, assignments, midterm and final for theory and lab, with every total already filled in. Theory and lab combine by credit hours (a 2+1 course gives theory 66.67 and lab 33.33). Bars for each part, the course GPA and marks out of 100 update as you type. |
| **Target Grade** | Pick a grade and see the marks every empty box needs, how hard that is (Easy, Stretch or Hard), and where you stand on a 0 to 100 bar. |
| **GPA Calculator** | Credit hours (1 to 7) and a grade for each course give the semester GPA, with a bar for every course. |
| **CGPA Calculator** | *Quick* mode adds this semester to your CGPA so far. *Semester-wise* takes each semester's CGPA as the portal lists it and works out that semester's own GPA, with a trend chart and breakdown. |
| **Guide** | The official grade scale, mark weights, worked examples and keyboard shortcuts. |

### Built for everyday use

| | |
| --- | --- |
| ⌨️ **Keyboard first** | <kbd>Enter</kbd> or <kbd>Tab</kbd> jumps to the next mark box and <kbd>Shift</kbd> + <kbd>Tab</kbd> goes back. Buttons are skipped, so you only move between marks. |
| ➡️ **Send to the next page** | **Send to GPA** copies every subject's name, credit hours and grade from Internal Marks. **Send to CGPA** puts the semester's credit hours and GPA into Quick mode, so you only add your CGPA so far. |
| 🖼️ **Save Image or PDF** | Save a clean summary image (shares straight to WhatsApp on phones) or print a full report that fits one A4 page. |
| 🔒 **Private by design** | No accounts, database, analytics or cookies. Your data is saved only in your browser. |
| 🌗 **Dark and light themes** | Dark by default, with a toggle in the header that remembers your choice. |
| 📱 **Works on phones** | A phone-friendly layout that can be added to your home screen. |

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/internal-marks.png" alt="Internal Marks page with theory and lab marks, bars, GPA and marks rings" width="100%" />
      <p align="center"><b>Internal Marks</b><br /><sub>Every total pre-filled, results update as you type</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/target-grade.png" alt="Target Grade section showing what each empty box needs for an A" width="100%" />
      <p align="center"><b>Target Grade</b><br /><sub>What each empty box needs for the grade you want</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/gpa-calculator.png" alt="GPA Calculator with six courses and a semester GPA of 3.61" width="100%" />
      <p align="center"><b>GPA Calculator</b><br /><sub>Credit hours and grades to semester GPA</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/cgpa-calculator.png" alt="CGPA Calculator in semester-wise mode with a trend chart" width="100%" />
      <p align="center"><b>CGPA Calculator</b><br /><sub>Each semester's GPA from the portal's CGPA list</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top" align="center">
      <img src="docs/screenshots/export-image.png" alt="Saved result image for one subject" width="100%" />
      <p align="center"><b>Save Image</b><br /><sub>A compact summary, ready to share</sub></p>
    </td>
    <td width="50%" valign="top" align="center">
      <img src="docs/screenshots/mobile.png" alt="Internal Marks on a phone" width="60%" />
      <p align="center"><b>On a phone</b><br /><sub>Same features, sized for small screens</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/screenshots/gpa-light.png" alt="GPA Calculator in the light theme" width="100%" />
      <p align="center"><b>Light theme</b></p>
    </td>
  </tr>
</table>

## How grades are worked out

### Grade scale

The CUI scale for students admitted in Fall 2021 or later (CUI Graduate Handbook 2023, section 2.10). Percentages are rounded to a whole number before the grade is picked, as the handbook says.

| Grade | A | A- | B+ | B | B- | C+ | C | C- | D+ | D | F |
| --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **Marks** | 85+ | 80–84 | 75–79 | 71–74 | 68–70 | 64–67 | 61–63 | 58–60 | 54–57 | 50–53 | < 50 |
| **Points** | 4.00 | 3.66 | 3.33 | 3.00 | 2.66 | 2.33 | 2.00 | 1.66 | 1.30 | 1.00 | 0.00 |

### Mark weights

| Part | Quizzes | Assignments | Midterm | Final | Total |
| --- | :-: | :-: | :-: | :-: | :-: |
| **Theory** | 15 | 10 | 25 | 50 | 100 |
| **Lab** | 15 | 10 | 25 | 50 | 100 |

- Quizzes and assignments share 25. With none of one, the other counts for the full 25.
- Lab quizzes start at none, so lab assignments count for the full 25. If your lab does have quizzes, add them with **+** and the 15 / 10 split applies.
- Each row holds 0 to 6 quizzes or assignments, and the pencil changes any total.

### Formulas

```text
Course marks   = theory % × theory credits ÷ total credits
               + lab %    × lab credits    ÷ total credits

Semester GPA   = Σ (grade points × credits) ÷ Σ credits

New CGPA       = (CGPA so far × credits so far + semester GPA × semester credits)
               ÷ (credits so far + semester credits)

GPA from CGPAs = (CGPA after × credits after − CGPA before × credits before)
               ÷ this semester's credits
```

Since the portal rounds every CGPA to 2 decimals, a GPA worked out from CGPAs can be a few hundredths off. The app says so beside the result.

## Privacy

| | |
| --- | --- |
| **Accounts** | None |
| **Storage** | Your browser only (`localStorage`). Clearing the site's data removes it. |
| **Analytics and tracking** | None |
| **Cookies** | None |
| **Network** | Nothing you type is ever sent to a server. Fonts are self-hosted. |

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) App Router, every page pre-rendered as static HTML |
| UI | [React 19](https://react.dev) and [Tailwind CSS 4](https://tailwindcss.com) |
| Language | [TypeScript](https://www.typescriptlang.org) in strict mode |
| Charts | Hand-written SVG |
| Export | Canvas-drawn PNG, and a print stylesheet for the A4 PDF |
| State | `localStorage` through `useSyncExternalStore` |
| Package manager | [pnpm](https://pnpm.io) |

Only three runtime dependencies: `next`, `react` and `react-dom`. No UI kit, chart or state libraries.

## Project structure

```text
src/
├── app/                 Routes, metadata, sitemap, robots, icons and the 404 page
│   ├── internal-marks/
│   ├── gpa-calculator/
│   ├── cgpa-calculator/
│   └── guide/
├── components/
│   ├── internal/        Mark entry, result cards and Target Grade
│   ├── gpa/             GPA calculator
│   ├── cgpa/            CGPA calculator, both modes
│   ├── guide/           Grade scale, weights and shortcuts
│   ├── export/          Save Image and Print or PDF
│   ├── send/            Send to GPA and Send to CGPA
│   └── brand/ layout/ ui/
└── lib/                 Grading scale, calculations, targets, store and export
```

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or later and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/MuddasarGhafoor/CUI-Grades.git
cd CUI-Grades
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Make a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Check the code with ESLint |
| `pnpm typecheck` | Check types with TypeScript |

### Environment

| Variable | Required | Purpose |
| --- | :-: | --- |
| `NEXT_PUBLIC_SITE_URL` | No | The live address, used for canonical links, the sitemap and link previews. Vercel's production address is picked up on its own, so set this only for a custom domain. See [`.env.example`](.env.example). |

## Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/MuddasarGhafoor/CUI-Grades)

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import this repository. Vercel detects Next.js and pnpm, so keep the default settings.
2. Deploy. Every push to `main` deploys again, and pull requests get their own preview links.
3. For a custom domain, add `NEXT_PUBLIC_SITE_URL` under **Settings → Environment Variables** and redeploy.
4. Open `/sitemap.xml` and `/robots.txt` to check they show the live address. You can also submit the sitemap in Google Search Console.

## Contributing

Issues and pull requests are welcome. Before opening a pull request, please run:

```bash
pnpm typecheck && pnpm lint && pnpm build
```

## License

Released under the [MIT License](LICENSE). © 2026 Muddasar Ali Ghafoor.
