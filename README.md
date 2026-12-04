# Personal portfolio

A fast, accessible, single-page portfolio built with **React, Vite, TypeScript and Tailwind CSS**, deployed for free to **GitHub Pages** with GitHub Actions. No backend, no tracking, no paid services.

All text, projects, skills and experience live in [`content/`](content/) as JSON files. You edit those, never the components.

## Quick start

Needs Node.js 20 or newer (22 recommended).

```bash
npm install
npm run dev          # http://localhost:5173, reloads as you edit content/ or src/
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Validate content, typecheck, build to `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run check` | Lint (including accessibility rules), typecheck and content validation |
| `node scripts/browser-check.mjs` | Real-browser checks (see [Testing](#testing)) |

## Editing your content

| File | Contains |
|---|---|
| [`content/site.json`](content/site.json) | Name, title, tagline, intro, page title and description (SEO), and your links. GitHub is required; `linkedin` and `email` are optional: leave the key out and that row is not shown |
| [`content/about.json`](content/about.json) | The About paragraphs and the technical-interest chips |
| [`content/projects.json`](content/projects.json) | One entry per featured project |
| [`content/skills.json`](content/skills.json) | Skill groups; each group is a title and a list of items |
| [`content/experience.json`](content/experience.json) | The experience timeline |

### Adding a project

Add an object to `items` in `content/projects.json`:

```jsonc
{
  "id": "my-project",                       // lower-case words joined by hyphens, unique
  "title": "Project name",
  "summary": "One or two sentences, shown on the card.",
  "status": "Personal project",             // a short label above the title
  "subtitle": "Optional line under the title",
  "architectureFirst": false,               // true shows the architecture diagram right after the summary
  "tags": ["Python", "LLM"],                // the card shows the first four
  "highlights": ["A factual statement.", "Another one."],   // a short bullet list; and/or "sections": [{ "heading": "Overview", "paragraphs": ["..."], "bullets": ["..."] }]
  "links": [{ "label": "Source code", "href": "https://github.com/..." }],   // may be []
  "media": {                                // either or both; may be {}
    "architecture": { "src": "images/projects/my-project/architecture.svg", "width": 1000, "height": 440, "alt": "What the diagram shows", "caption": "Optional caption" },
    "screenshot":   { "src": "images/projects/my-project/screenshot.png",  "width": 1200, "height": 800, "alt": "What the screenshot shows" }
  },
  "placeholder": false                      // true shows a "Draft" badge and blocks publishing (see below)
}
```

Put images under `public/images/projects/<id>/`. `width` and `height` are the image's real pixel size: they reserve space so the page does not jump while loading. Diagrams are shown on a white card so they stay readable in dark mode, so draw them for a light background.

### Placeholders

Anything still to be written is wrapped in square brackets, such as `"[Your title]"`, or flagged `"placeholder": true`. On the page, placeholder text is **dashed-underlined** so it is easy to spot.

- `npm run validate` lists every placeholder and exits 0.
- With `--strict` (or `STRICT_CONTENT=1`) it exits 2 while any remain (exit 1 is reserved for real errors such as a bad URL or a missing image, which always fail). **The deploy workflow runs in strict mode: while placeholders remain it publishes a plain "coming soon" page ([`scripts/holding-page.mjs`](scripts/holding-page.mjs)) instead of the site, so a half-written portfolio is never shown and the workflow does not fail.** Once every placeholder is replaced, the next push publishes the real site. To publish the draft site on purpose, set the repository variable `ALLOW_PLACEHOLDERS` to `true` (Settings, Secrets and variables, Actions, Variables).

### Confidentiality check

To keep employer names and internal system names out of the page, create a file named `.confidential-terms` in the project root with one term per line:

```
# employer names, internal system names, internal host names...
```

`npm run validate` fails if any content file contains one of them (case-insensitive). The file is listed in `.gitignore`, so the list itself is never published. Add the check to your habit: also read your experience bullets once with a stranger's eyes.

Two rules for content: describe employers generically (for example "Global manufacturing enterprise"), and never state a result or number you cannot back up and are not free to share.

## Design

Calm, editorial and mostly neutral, with one teal accent. Light and dark themes follow the system setting until the visitor picks one with the toggle (remembered in the browser; the theme is applied before first paint, so there is no flash).

- **Tokens:** colours are CSS variables at the top of [`src/styles/index.css`](src/styles/index.css). To change the accent, edit `--accent`, `--accent-fg` and `--accent-soft` in both `:root` and `.dark`. All current pairs meet WCAG AA (lowest text contrast 5.25:1).
- **Type:** Inter for text and JetBrains Mono for labels and tags, both self-hosted through `@fontsource` (no request to a font service).
- **Motion:** sections fade in on scroll and cards lift on hover, in CSS. All of it is switched off when the visitor prefers reduced motion. (The site is a React app, so it needs JavaScript; a notice is shown without it.)

## Accessibility and performance

Measured with Lighthouse (mobile profile, production build): **Performance 99, Accessibility 100, Best Practices 100, SEO 100**; largest contentful paint 2.1 s, no blocking time, layout shift 0.01. The JavaScript is about 76 KB gzipped, and no request leaves your own domain.

Built in: one `h1` and labelled landmarks, a skip link, a visible focus ring everywhere, keyboard-operable cards and menu, a native `<dialog>` for project details (focus trap, `Esc` to close, focus returns to the card), real alt text, explicit image sizes, lazy-loaded images, and `eslint-plugin-jsx-a11y` in the lint step. Lighthouse automates only part of accessibility, so also try the site with the keyboard and a screen reader after you change the layout.

## Testing

`npm run check` runs lint, typecheck and content validation. For real-browser behaviour:

```bash
npm run build
npx vite preview --host 127.0.0.1 --port 4173      # leave running
node scripts/browser-check.mjs                     # in a second terminal
```

It drives Chrome or Edge (set `CHROME` to the executable if it is not at the default Windows path) and checks, in both themes and at desktop and phone width: no horizontal overflow, the keyboard order (skip link first), the project dialog (opens as a modal, is labelled, moves focus in, closes on `Esc` and returns focus), the theme toggle and its memory, the mobile menu, scroll reveal, equal card heights, that every request stays on the site's own origin, and no console errors. Screenshots go to `SHOT_DIR` (default: your temp folder).

## Deploying to GitHub Pages

1. **Create the repository.** For a user site at `https://<username>.github.io`, the repository must be named exactly `<username>.github.io` and be public.
2. **Use your personal identity for commits** (inside this repository only, not globally):
   ```bash
   git config user.name "Your Name"
   git config user.email "your-personal-email"
   ```
   Commit history is public. If you do not want your email in it, use your GitHub noreply address (`<id>+<username>@users.noreply.github.com`; see Settings, Emails).
3. **Push to `main`.**
4. **Turn on Pages:** Settings, Pages, **Source: GitHub Actions**.
5. **Switch the Pages source to GitHub Actions straight after creating the repository.** For a repository named `<username>.github.io`, GitHub turns Pages on by itself at the first push, in "Deploy from a branch" mode, and that mode publishes your raw source files (a broken page). It cannot be switched off afterwards, only replaced, so the first successful workflow run is what fixes it.
6. The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) then lints, typechecks, validates the content (strict), builds and deploys. It also runs the checks on pull requests without deploying. Watch it on the Actions tab.

**Project site instead of a user site** (`https://<username>.github.io/<repo>/`): set the repository variable `VITE_BASE` to `/<repo>/`. Locally, `VITE_BASE=/<repo>/ npm run build` does the same.

**Custom domain:** add it under Settings, Pages, and put a `CNAME` file containing the domain in `public/`.

**Link previews:** add `public/og-image.png` (about 1200 by 630) and an `og:image` meta tag in `index.html`. It is left out until you have an image to show.

## npm and the lock file

[`.npmrc`](.npmrc) pins the public npm registry. This matters if you work behind a company package mirror: without it, `package-lock.json` would record the mirror's internal host name, which would end up in your public repository and break the GitHub build. If you regenerate the lock file, check it with `grep -o '"resolved": "https://[^/]*' package-lock.json | sort -u`: every line should be `https://registry.npmjs.org`.

## Layout

```
content/              the only files you edit: site, about, projects, skills, experience (JSON)
public/               favicon, robots.txt and images/projects/<id>/ (diagrams, screenshots)
scripts/              validate-content.mjs (build-time checks), browser-check.mjs (real-browser checks)
src/components/       Nav, Hero, About, Projects (card + dialog), Skills, Experience, Contact, Footer
src/hooks/            useTheme, useReveal
src/lib/              content.ts (loads and types the JSON), text.tsx (placeholder styling)
src/styles/index.css  design tokens, base styles, the dialog and reveal rules
.github/workflows/    deploy.yml
```
