# CUI-Grades

Calculate CUI internal marks, semester GPA and CGPA with pre-filled totals and keyboard-friendly inputs.

An unofficial student tool. Not affiliated with COMSATS University Islamabad.

## Features

- **Internal Marks:** quizzes, assignments, midterms and finals for theory and lab, with every total already filled in. Enter or Tab jumps to the next box.
  - Starts with Subject 1, and + adds the next subject at once with its name ready to type over.
  - Theory and lab each have their own card, marked out of 100. Under them, each part's bars, one under the other, show its marks and its share of the course by credit hours (2+1 gives theory /66.67 and lab /33.33), beside two cards with the course's GPA and marks out of 100.
  - − and + on the quiz and assignment rows set how many there are, from 0 to 6. Lab quizzes start at none. The pencil changes the totals.
- **Target Grade:** a section you can open or close; it starts closed and then stays as you last left it. Each grade shows the score it needs in every empty box (or a tick once it's yours). Pick one to see the marks each empty box needs, then the score needed with how hard it is (Easy, Stretch, Hard), and where you stand on a 0 to 100 bar with your marks so far, with the target's marks, and the best possible.
- **GPA Calculator:** its own page. Pick each course's credit hours (1 to 7) and grade. The grading table shows every course's GPA and grade with a bar out of 4.00, beside the semester GPA. Saved in the browser, and Reset starts over with six empty courses.
- **CGPA Calculator:** its own page with two modes, each saved separately until you press Reset.
  - *Quick:* a small table with your credit hours and CGPA so far, plus this semester's credit hours and GPA. Shows details, a comparison of the three figures with a short remark, and the new CGPA.
  - *Semester-wise:* every semester's credit hours plus either the CGPA after it (as the portal lists it, the default) or its GPA. The other one is worked out, so you can find each semester's GPA from the portal's CGPA list. Shows a trend chart, details, a semester breakdown with the change, and the CGPA.
  - Both show the working with your own numbers.
- **Send to the next page:** "Send to GPA" on Internal Marks copies every subject's name, credit hours (theory + lab) and grade to the GPA page; subjects still missing marks come with no grade, to pick there. "Send to CGPA" on the GPA page puts the semester's credit hours and GPA in Quick mode's "This Semester" row, so you only add your CGPA so far. It's a one-time copy that replaces what's there (the button asks with a "?" first if the next page has entries), then opens that page. The button sits before Save Image.
- **Guide:** the official grade scale, mark weights, how GPA and CGPA are worked out (with examples), and the keyboard shortcuts.
- **Export:** on the Internal Marks, GPA and CGPA pages, save the result as an image (shares straight to WhatsApp on phones) or print / save as PDF on one A4 page. The image is a compact summary. Internal Marks exports the subject on screen with every mark. The printed sheet adds each course's grade bar (GPA), or the details, comparison bars, trend chart and notes such as left-out semesters (CGPA).
- Dark and light themes, a phone-friendly layout, and a page that can be added to the home screen.

## Privacy

Everything you type is saved only in your own browser (localStorage). There are no accounts, no database, no analytics and no cookies, and nothing is sent to a server. Clearing the site's data in your browser removes it.

## Grading

Uses the CUI scale for students admitted in Fall 2021 or later (CUI Graduate Handbook 2023, section 2.10): A from 85%, down to D at 50%, the minimum pass. Percentages are rounded to a whole number before the grade is picked, as the handbook says.

| | Weight |
|---|---|
| Theory | Quizzes 15, assignments 10, midterm 25, final 50 |
| Lab | Lab quizzes 15, lab assignments 10, lab midterm 25, lab final 50 |

Quizzes and assignments share 25 in each part: with none of one, the other counts the full 25. Lab quizzes start at none, so lab assignments count 25 until you add one. A subject with a lab combines theory and lab by credit hours.

## Tech

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · pnpm. No database and no UI or chart libraries. Charts are plain SVG, and the result image is drawn on a canvas.

```
src/
  app/            pages, metadata, sitemap, robots, icons
  components/     UI by area: internal, gpa, cgpa, guide, export, send, brand, layout, ui
  lib/            grading scale, calculations, targets, store, sending between pages, export
```

## Run locally

Needs Node.js 20.9 or later and pnpm.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

Checks:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Deploy on Vercel

1. Push this repository to GitHub.
2. On vercel.com, choose **Add New → Project** and import the repository. Vercel detects Next.js and pnpm on its own; keep the default build settings.
3. Deploy. Every push to `main` deploys again, and pull requests get their own preview links.
4. The site's own address (for canonical links, the sitemap and link previews) is picked up from Vercel automatically. If you add a custom domain later, also add `NEXT_PUBLIC_SITE_URL` with that address under **Settings → Environment Variables** and redeploy. See `.env.example`.
5. After the first deploy, open `/sitemap.xml` and `/robots.txt` to check they show the live address, and optionally submit the sitemap in Google Search Console.
