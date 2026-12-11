# Fabric

Matthijs's design system, published at https://fabric.technischepartij.nl/.

It holds the design tokens, the UI rules, one page per component with a live sample, the preferred stack, how we test, and a starter kit for new projects. People browse it, and agents read it. Every page is also raw markdown: add `.md` to its path. https://fabric.technischepartij.nl/llms.txt lists every page, with one line on what it holds.

## Layout

- `src/content/docs/`: the pages, in markdown. This is the source of truth.
- `src/demos/`: the live samples, one React file per component page.
- `src/components/ui/` and `src/components/reui/`: shadcn/ui and ReUI components, added with the shadcn CLI.
- `src/pages/[...slug].md.ts` and `src/pages/llms.txt.ts`: the raw markdown pages and the index for agents.
- `starter-kit/`: the template a new project copies. Its `src/styles/tokens.css` is the one tokens file; the site imports it too.
- `.github/workflows/pages.yml`: builds the site and deploys it to GitHub Pages on each push to `main`.

## Run it

```sh
npm install
npm run dev     # http://localhost:4321/
npm run build   # into dist/
```

## Why the site uses Starlight

Starlight builds a docs site from markdown, with search, navigation, and light and dark themes. Its React integration runs the live samples on the same pages. Astro endpoints add the raw `.md` pages and `llms.txt` in a few lines each.
