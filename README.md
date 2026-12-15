# Fabric

A design system, published at https://fabric.technischepartij.nl/.

Browse the docs on the Fabric site. Find the Markdown docs and demo links in [`llms.txt`](https://fabric.technischepartij.nl/llms.txt).

## Layout

- `src/content/docs/` contains the Markdown and MDX pages.
- `src/demos/`: the live samples, one React file per component page.
- `src/components/ui/` and `src/components/reui/`: shadcn/ui and ReUI components, added with the shadcn CLI.
- `src/pages/[...slug].md.ts` and `src/pages/llms.txt.ts`: the raw markdown pages and the index for agents.
- `starter-kit/`: the template a new project copies. Its `src/styles/tokens.css` is the one tokens file; the site imports it too.
- `docs-kit/`: the documentation site a repository copies. The site builds it into the Docs site demo.
- `.github/workflows/pages.yml`: builds the site and deploys it to GitHub Pages on each push to `main`.

## Run it

```sh
npm install
npm run dev     # http://localhost:4321/
npm run build   # into dist/
```

## Why the site uses Starlight

Starlight builds a docs site from markdown, with search, navigation, and light and dark themes. Its React integration runs the live samples on the same pages.
