# zaydest.github.io

The portfolio of Abdul Zaid, Lead Data Scientist. A static site built with [Astro](https://astro.build) and hosted on GitHub Pages.

## Run it on your computer

You need Node 22.23 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:4321. Drafts show up here and never on the site.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local preview with drafts |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves `dist/` the way visitors will see it |
| `npm run check` | Finds type errors |
| `npm test` | Checks links, page details, privacy and the enquiry logic. Build first. |
| `npm run stills` | Draws the stills of the 3D pictures again. Needed after a change in `src/lib/shapes.ts`, or to the light in `src/lib/scene.ts`. |

## Change the content

You can make any of these edits on github.com with the pencil button. Every change to `main` goes live after the checks pass.

| To change | Edit |
| --- | --- |
| Name, title, introduction, links | `src/data/profile.ts` |
| Contact email | `email` in `src/data/profile.ts`. While it is empty, the form offers "copy" and LinkedIn only. |
| Consulting services | `src/data/services.ts` |
| The animated story on the home page | `src/data/story.ts` |
| The use cases you have solved | `src/data/useCases.ts` |
| Skills and research interests | `src/data/expertise.ts` |
| Roles, mentoring, education and certifications | `src/data/journey.ts`. The home page counts seminars, degrees and certifications in `src/pages/index.astro`. |
| Quantum AI sources and plans | `src/data/quantum.ts` |
| Planned lab research | `src/data/plans.ts` |

### Publish an article

1. Copy `src/content/articles/_template.md` and rename it without the underscore. The file name becomes the address.
2. Write it, with a source for every claim. "My view" is published as your opinion, so write that part yourself.
3. Read it once more in the local preview.
4. Change `draft: true` to `draft: false`. Until then the article stays off the site, but anyone can read its text in this repository.

### Publish an experiment

Add a Markdown file to `src/content/research/`, using the three there as a pattern. Include the method, results and limitations. `order` sets its place in the AI Lab, `shape` is the 3D picture at the top, `caption` says in one sentence what that picture shows, and `label` names its maroon piece in 22 characters at most. If the test set has 400 samples or fewer, add `tested: { right: 7, total: 9 }` to draw one dot per sample.

### Add a use case

Copy a block in `src/data/useCases.ts`. Describe the client by type, never by name, and leave out the names of their systems. The last step is always the person who uses the result. `shape` is the 3D picture beside it, and each label in `tags` is pinned to a point in that picture. Three labels are the most a picture can carry. One label has `person: true`, for the point where a person takes over. The tests stop a label that covers another one.

The texts give the number in words, so search `src/` for "eight" and change the ones that count use cases. The same goes for designs.

### Add a design

Designs are the detailed proposals in `src/content/case-studies/`. Copy a file there. Five fields need care:

- `status` is `implemented`, `prototype`, `concept` or `proposed`. The page explains to readers what the choice means.
- `diagram` describes the interactive drawing. Give each node a column and a row, and mark the points where someone decides with `person: true`. Routes must move right at every step. The build stops with a message if one doesn't.
- `shape` is the 3D picture. The options are at the end of `src/lib/shapes.ts`.
- `caption` says in one sentence what the picture shows, and what its maroon piece stands for.
- `label` names the maroon piece in a few words, 22 characters at most. On a phone or an upright tablet it stands in for the caption.

### Change a 3D picture

Each picture is a short list of solid pieces in `src/lib/shapes.ts`, and `views` in the same file says how it is seen. The field `shape` decides which one stands beside a use case, a chapter of the story, a service, a field of expertise, a design or an experiment. After a change to a picture, run `npm run stills` and open the address it prints. Your browser draws every picture once, and the stills in `src/assets/forms/` are replaced. The home page has nine steps and the use cases eight, and their labels are pinned to points in the pictures, so look at those as well. The label at the top of the other pages finds the maroon piece by itself, unless `views` gives it a place with `tag`.

## Deploy, and undo a deployment

`.github/workflows/deploy.yml` runs on every push to `main`. It installs the locked dependencies, checks them for known vulnerabilities, type-checks, builds and tests. Only then does it publish to GitHub Pages. A last job measures the live pages with Lighthouse and writes the scores to the run summary. Pull requests are built and tested, never published.

One-time setup: in the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.

To undo a change, open the commit on GitHub, choose **Revert**, and merge. To put an earlier version back immediately, open **Actions**, pick the last good run, and choose **Re-run all jobs**.

## How it is put together

```
src/content/     Designs, experiments and articles in Markdown
src/content.config.ts   The rules each Markdown file has to meet
src/data/        Everything else you might want to edit
src/pages/       One file per page
src/components/  Trace (diagrams), Qubit, EnquiryForm, and the layout pieces such as Picture, Stand and CaseCard
src/lib/shapes.ts       The 3D pictures, each a short list of solid pieces
src/lib/scene.ts        Lights and draws them with WebGL, and turns one into the next
src/assets/forms/       Stills of the pictures, one for the dark page and one for the light page, for the first moment and for slower machines
src/styles/global.css   Colours and type
tools/stills.mjs        Draws the stills again after a picture has changed
tests/           Run on every change
```

- **The 3D pictures** are built from one kind of solid piece, which size and rounding turn into a box, a ball, a card, a drum or a rod. Maroon pieces mark the point where a person makes the decision, as they do in the diagrams. Studio light, soft shadows and a polished floor come from a few small shaders, without a 3D library. The room is dark or light like the page (`day` in the shaders). In the dark a picture brings its ground along, written there as a number, so change it together with the dark `--bg`. On the light page it has only a rose haze, which ends before its edge. It all starts after the page has loaded and been drawn, so it never holds up the text. The other pictures share one hidden canvas and start when the first of them comes close.
- **Every picture stands on something.** `Picture` has no frame and rests on the lower edge of its place, so the block that follows carries it. `Stand` puts a large one beside the heading of a section, and `CaseCard` a small one on a card. On the home page the gate from the first screen stands on the maroon ground of the closing invitation. Without hardware graphics the stills stay. If a device takes its graphics away for a while, they return until it is back.
- **The story** on the home page and **the use cases** share one component, `Stage`. The picture stays in view and changes as the reader scrolls, and each label is pinned to a point in it (`at` in the data files).
- **Motion:** every picture plays one short scene in rounds of eight seconds and then rests, and its still shows it at rest. `how` says what a piece does and `start` when, and the tests stop a scene that runs too long. A piece that waits for a person (`held`) looks like the others until it is needed, and only then turns maroon. When a picture changes, its surfaces turn to dust from left to right, and the dust becomes the next picture. In the two stories a picture also follows the reader's scrolling, and all of them lean a little towards the mouse. A device that can't keep up gets a coarser picture instead of a slower one. Headings and cards that start below the window rise into place, through a short script in `src/layouts/Base.astro`. Visitors who ask their device for less motion see none of this.
- **Colour** is black, warm greys and maroon, set at the top of `src/styles/global.css` for the dark and light themes. Maroon has one meaning: the main action, with the ground under the closing invitation, and every point where a person decides. Two pictures are exceptions: on Journey the maroon ball marks the current role, and on the 404 page the maroon tile is the missing piece. What is merely selected is white.
- **React** is used for three interactive parts: the diagrams, the qubit and the enquiry form. Everything else is plain HTML.
- **The enquiry form** writes an email for the visitor to send. The site can't send or store anything itself, and the form never claims that a message has been sent.
- **Security:** each page has a content security policy that allows only this site's own files. Dependabot proposes dependency updates every month.
