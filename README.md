# Watchfloor

A cybersecurity course that takes a complete beginner to job-ready. It is a static website: no server, no accounts, no tracking.

**Status:** 66 of 192 lessons are written. Part 1 (modules 0 to 5) and module 6 are complete, and there is one preview lesson each from web security and the SOC module.

## Run it

You need Node.js 22.18 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000. Full-text search works only in the finished build.

## Build it

```bash
npm run build
```

This writes the finished site to `out/`. To look at it the way visitors will:

```bash
npm run serve
```

## Put it online

Upload the folder `out/` to any web host, for example Cloudflare Pages, Netlify, GitHub Pages, or your own server. If the site lives in a sub-folder, as on GitHub project pages, build it like this:

```bash
NEXT_PUBLIC_BASE_PATH=/watchfloor npm run build
```

## Check it

| Command | What it does |
|---|---|
| `npm run check` | Lesson rules, types, lint, and unit tests, side by side |
| `node scripts/record-powershell.ts /path/to/pwsh` | Asks a real PowerShell for its answers again. Needed only after a change to `tests/unit/powershell-snippets.txt` |
| `npm run test:e2e` | Uses the finished site in Chrome like a learner would. Run `npm run build` first |

## Change it

| To change | Edit |
|---|---|
| The course name | `src/lib/site.ts` |
| A number, version, or exam code | `content/facts.ts`. The build warns when a fact is due for review |
| The list of modules and lessons | `content/course.ts` |
| A lesson | `content/<module>/<number>-<name>.mdx` |
| A lab | `content/labs/<name>.ts` |
| An animated scene | `src/components/scene/scenes/<name>.tsx` |
| A glossary entry | `content/glossary.ts` |

`npm run content` checks every lesson and stops with a clear message if a rule is broken: five questions with explained answers, at least five flashcards, a scene, a lab, and two sources.

## Rules for new lessons

- Simple English. Explain a technical word the first time, or link it with `<Term>`.
- Never write an exam code, version, or statistic by hand. Put it in `content/facts.ts`.
- Every code sample must run. The tests execute them, and compare the practice shell with the real Bash and the real Git. The practice PowerShell is compared with 549 recorded answers of the real PowerShell 7.6. Commands that exist only on Windows are checked against Microsoft's documentation, not against a real Windows.
- Each attack comes with how to notice it and how to fix it. Targets are pretend systems or the learner's own machines.
- Original questions only. Never real exam questions.
