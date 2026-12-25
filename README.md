<div align="center">

<img src="src/app/icon.svg" alt="CUI-Grades logo" width="96" />

# CUI-Grades

Internal marks, semester GPA and CGPA calculators for COMSATS students, worked out the way the handbook does it. Pre-filled totals, keyboard-first entry, a target grade planner and one-page exports. Free, private, and everything stays in your own browser.

[![Live Demo](https://img.shields.io/badge/Live_Demo-cui--grades.vercel.app-2dd4bf?style=for-the-badge&logo=vercel&logoColor=black)](https://cui-grades.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-2dd4bf)](LICENSE)

</div>

<p align="center">
  <img src="docs/screenshots/home.png" alt="CUI-Grades home page in the dark theme" width="100%" />
</p>

| Internal Marks | Target Grade |
| :---: | :---: |
| ![Internal Marks page with theory and lab marks, bars, GPA and marks rings](docs/screenshots/internal-marks.png) | ![Target Grade section showing what each empty box needs for an A](docs/screenshots/target-grade.png) |
| **GPA Calculator** | **CGPA Calculator** |
| ![GPA Calculator with six courses and a semester GPA of 3.61](docs/screenshots/gpa-calculator.png) | ![CGPA Calculator in semester-wise mode with a trend chart](docs/screenshots/cgpa-calculator.png) |

## Table of contents

- [About](#about)
- [Features](#features)
- [More screenshots](#more-screenshots)
- [How grades are worked out](#how-grades-are-worked-out)
- [Privacy](#privacy)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## About

Working out internal marks by hand means remembering every total, every weight and how theory and lab combine. **CUI-Grades** does that for you on the official CUI grading scale and mark weights. Every total is already filled in, results update as you type, and a target grade planner shows what you still need. You can then pass your results straight on to the GPA and CGPA calculators. There are no accounts, and nothing you type leaves your browser unless you share it yourself.

> [!NOTE]
> CUI-Grades is an unofficial student project. It is not affiliated with or endorsed by COMSATS University Islamabad. Always confirm final results on the official portal.

## Features

### Calculators

| Page | What it does |
| --- | --- |
| **Internal Marks** | Quizzes, assignments, midterm and final for theory, and assignments, midterm and final for lab, with every total already filled in. Theory and lab combine by credit hours (a 2+1 course gives theory 66.67 and lab 33.33). Bars for each part, the course GPA and marks out of 100 update as you type. |
| **Target Grade** | Pick a grade and see the marks every empty box needs, how hard that is (Easy, Stretch or Hard), and where you stand on a 0 to 100 bar. |
| **GPA Calculator** | Credit hours (1 to 7) and a grade for each course give the semester GPA, with a bar for every course. |
| **CGPA Calculator** | *Quick* mode adds this semester to your CGPA so far. *Semester-wise* takes each semester's CGPA as the portal lists it and works out that semester's own GPA, with a trend chart and breakdown. |
| **Guide** | The official grade scale, mark weights, worked examples and keyboard shortcuts. |

### Built for everyday use

| | |
| --- | --- |
| **Keyboard first** | <kbd>Enter</kbd> or <kbd>Tab</kbd> jumps to the next mark box and <kbd>Shift</kbd> + <kbd>Tab</kbd> goes back. Buttons are skipped, so you only move between marks. |
| **Send to the next page** | **Send to GPA** copies every subject's name, credit hours and grade from Internal Marks. Subjects still missing marks take the target grade you picked, or the best grade still possible if you picked none. **Send to CGPA** puts the semester's credit hours and GPA into Quick mode, so you only add your CGPA so far. |
| **Share between devices** | The Share page packs the subjects, GPA and CGPA you tick into one link and a QR code. Open it on another phone, laptop or account and add the records there, or replace what it has. It is a copy, so share a new link after changes. |
| **Save Image or PDF** | Save a clean summary image (shares straight to WhatsApp on phones) or print a full report that fits one A4 page. |
| **Private by design** | No accounts, database, analytics or cookies. Your data is saved only in your browser. |
| **Dark and light themes** | Dark by default, with a toggle in the header that remembers your choice. |
| **Works on phones** | A phone-friendly layout that can be added to your home screen. |

## More screenshots

<table>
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
| **Lab** | None | 25 | 25 | 50 | 100 |

- In theory, quizzes and assignments share 25. With none of one, the other counts for the full 25.
- Labs have no quizzes, so lab assignments count for the full 25.
- Use **−** and **+** to set how many quizzes or assignments there are (up to 6), and the pencil to change any total.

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
| **Share links** | The records are inside the link itself, compressed, after the `#`. Browsers never send that part to the website. Anyone you give the link to can read it. |

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) App Router, every page pre-rendered as static HTML |
| UI | [React 19](https://react.dev) and [Tailwind CSS 4](https://tailwindcss.com) |
| Language | [TypeScript](https://www.typescriptlang.org) in strict mode |
| Charts | Hand-written SVG |
| Export | Canvas-drawn PNG, and a print stylesheet for the A4 PDF |
| State | `localStorage` through `useSyncExternalStore` |
| Share links | The browser's own `CompressionStream`, with QR codes from [uqr](https://github.com/unjs/uqr) |
| Hosting | [Vercel](https://vercel.com) |

Only four runtime dependencies: `next`, `react`, `react-dom` and `uqr`. No UI kit, chart or state libraries.

## Project structure

```text
src/
├── app/                 # Routes, metadata, sitemap, robots, icons and the 404 page
│   ├── internal-marks/
│   ├── gpa-calculator/
│   ├── cgpa-calculator/
│   ├── share/
│   └── guide/
├── components/
│   ├── internal/        # Mark entry, result cards and Target Grade
│   ├── gpa/             # GPA calculator
│   ├── cgpa/            # CGPA calculator, both modes
│   ├── guide/           # Grade scale, weights and shortcuts
│   ├── export/          # Save Image and Print or PDF
│   ├── send/            # Send to GPA and Send to CGPA
│   ├── share/           # Share page: links, QR codes and opening a link
│   └── brand/ layout/ ui/
└── lib/                 # Grading scale, calculations, targets, store, share links and export
docs/screenshots/        # Images used in this README
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 20.9 or later
- [pnpm](https://pnpm.io)

### 1. Clone and install

```bash
git clone https://github.com/MuddasarGhafoor/CUI-Grades.git
cd CUI-Grades
pnpm install
```

### 2. Configure the environment (optional)

No environment variables are needed to run the app. The only optional one is listed in [`.env.example`](.env.example):

| Variable | Required | Purpose |
| --- | :-: | --- |
| `NEXT_PUBLIC_SITE_URL` | No | The live address, used for canonical links, the sitemap and link previews. Vercel's production address is picked up on its own, so set this only for a custom domain. |

### 3. Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Check the code with ESLint |
| `pnpm typecheck` | Check types with TypeScript |

## Deployment

The live version runs on [Vercel](https://vercel.com) at [cui-grades.vercel.app](https://cui-grades.vercel.app/).

1. Import the repository into [Vercel](https://vercel.com/new).
2. Keep the detected Next.js settings. No environment variables are needed, because Vercel's production address is picked up on its own.
3. Deploy.

If you add a custom domain, set `NEXT_PUBLIC_SITE_URL` to it so canonical links, the sitemap and link previews point there.

## Contributing

Found a bug or want a feature? [Open an issue](https://github.com/MuddasarGhafoor/CUI-Grades/issues). Pull requests are welcome too. Before opening one, please run:

```bash
pnpm typecheck && pnpm lint && pnpm build
```

## License

Released under the [MIT License](LICENSE). © 2026 Muddasar Ali Ghafoor.

---

<div align="center">

Built by [MuddasarGhafoor](https://github.com/MuddasarGhafoor) · [Live demo](https://cui-grades.vercel.app/)

</div>
