# Fabric

Matthijs's design system, published at https://technischepartij.nl/fabric/.

It holds the design tokens, the UI rules, one page per component with a live sample, the preferred stack, how we test, and a starter kit for new projects. People browse it; agents read it. Every page is also served as raw markdown (add `.md` to its path), and https://technischepartij.nl/fabric/llms.txt lists every page with one line on what it holds.

## Layout

- `src/content/docs/`: the pages, in markdown. This is the source of truth.
- `src/demos/`: the live samples, one React file per component page.
- `src/components/ui/` and `src/components/reui/`: shadcn/ui and ReUI components, added with the shadcn CLI.
- `src/pages/[...slug].md.ts` and `src/pages/llms.txt.ts`: the raw markdown pages and the index for agents.
- `starter-kit/`: the template a new project copies. Its `src/styles/tokens.css` is the one tokens file; the site imports it too.
- `.github/workflows/pages.yml`: builds the site and deploys it to GitHub Pages on every push to `main`.

## Run it

```sh
npm install
npm run dev     # http://localhost:4321/fabric/
npm run build   # into dist/
```

## Why Astro Starlight

Starlight builds a documentation site from markdown, with search, navigation, and light and dark themes out of the box. Its React integration runs the live samples as islands on the same pages. Astro endpoints add the raw `.md` pages and `llms.txt` in a few lines each.
