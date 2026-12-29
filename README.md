# zaydest.github.io

The portfolio of Abdul Zaid, Lead Data Scientist. A static site built with [Astro](https://astro.build) and hosted on GitHub Pages, with no server, database, cookies or third-party requests.

## Run it on your computer

You need Node 22.23 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:4321. Drafts are visible here and nowhere else.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local preview with drafts |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves `dist/` the way visitors will see it |
| `npm run check` | Finds type errors |
| `npm test` | Checks links, page details, privacy and the enquiry logic. Build first. |

## Change the content

You can make any of these edits on github.com with the pencil button. Every change to `main` goes live after the checks pass.

| To change | Edit |
| --- | --- |
| Name, title, introduction, links | `src/data/profile.ts` |
| Contact email | `email` in `src/data/profile.ts`. While it is empty, the form offers "copy" and LinkedIn only. |
| Consulting services | `src/data/services.ts` |
| Skills and research interests | `src/data/expertise.ts` |
| Roles and dates | `src/data/journey.ts` |
| Quantum AI sources and plans | `src/data/quantum.ts` |
| Planned lab research | `src/data/plans.ts` |
| Big headlines | `src/data/headlines.ts` |

### Publish an article

1. Copy `src/content/articles/_template.md` and rename it without the underscore. The file name becomes the address.
2. Write it, with a source for every claim. "My view" is published as your opinion, so write that part yourself.
3. Read it once more in the local preview.
4. Change `draft: true` to `draft: false`. Articles stay private until you do.

### Publish an experiment

Add a Markdown file to `src/content/research/`, using the three there as a pattern. Include the method, results and limitations. If the test set has 400 samples or fewer, add `tested: { right: 7, total: 9 }` to draw one dot per sample.

### Add a case study

Copy a file in `src/content/case-studies/`. Three fields need care:

- `status` is `implemented`, `prototype`, `concept` or `proposed`. The page explains to readers what the choice means.
- `diagram` describes the interactive drawing. Give each node a column and a row, and mark the points where someone decides with `person: true`. Routes must move right at every step. The build stops with a message if one doesn't.
- `shape` is the 3D form. The options are at the end of `src/lib/shapes.ts`.

### Change a big headline

Each line has its own letter width, so that all the lines are equally long. After changing the words, open the local preview, paste this into the browser console, and copy the numbers into `src/data/headlines.ts`:

```js
const lines = ['First line', 'second line'];
const s = Object.assign(document.body.appendChild(document.createElement('span')), { style: 'position:absolute;white-space:nowrap;font:700 100px "Anek Latin Variable";letter-spacing:-2px' });
const width = (text, stretch) => { s.textContent = text; s.style.fontStretch = stretch + '%'; return s.getBoundingClientRect().width / 100; };
const em = Math.min(Math.min(...lines.map((l) => width(l, 125))), Math.max(Math.max(...lines.map((l) => width(l, 75))), lines.reduce((t, l) => t + width(l, 104), 0) / lines.length));
console.log('--em:', (em + 0.03).toFixed(2), lines.map((l) => { let a = 75, b = 125; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; width(l, m) < em ? (a = m) : (b = m); } return `${l}: ${a.toFixed(1)}%`; }));
s.remove();
```

## Deploy, and undo a deployment

`.github/workflows/deploy.yml` runs on every push to `main`. It installs the locked dependencies, checks them for known vulnerabilities, type-checks, builds and tests. Only then does it publish to GitHub Pages. A last job measures the live pages with Lighthouse and writes the scores to the run summary. Pull requests are built and tested, never published.

One-time setup: in the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.

To undo a change, open the commit on GitHub, choose **Revert**, and merge. To put an earlier version back immediately, open **Actions**, pick the last good run, and choose **Re-run all jobs**.

## How it is put together

```
src/content/     Case studies, experiments and articles in Markdown
src/content.config.ts   The rules each Markdown file has to meet
src/data/        Everything else you might want to edit
src/pages/       One file per page
src/components/  Trace (diagrams), Qubit, EnquiryForm, and the layout pieces
src/lib/shapes.ts       The 3D forms, one short function each
src/lib/scene.ts        Draws and moves them with WebGL
src/styles/global.css   Colours and type
tests/           Run on every change
```

- **The 3D forms** are one cloud of particles. A section with `data-shape` gives the cloud its form when it reaches the middle of the screen. White particles mark the point where a person makes the decision, as they do in the diagrams.
- **Motion** can be paused in the header and follows the visitor's reduced-motion setting. Without hardware graphics the page works the same, minus the 3D.
- **React** is used for three interactive parts: the diagrams, the qubit and the enquiry form. Everything else is plain HTML.
- **The enquiry form** writes an email for the visitor to send. The site can't send or store anything itself, and the form says so.
- **Security:** each page has a content security policy that allows only this site's own files. Dependabot proposes dependency updates every month.
