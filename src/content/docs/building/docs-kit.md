---
title: Docs kit
description: "A documentation site a repository copies: Astro and Starlight in the Fabric shell, built from the repository's README and docs folder."
sidebar:
  order: 4
---

The docs kit is the [`docs-kit/`](https://github.com/mvhenten/fabric/tree/main/docs-kit) directory of the Fabric repository. A repository copies it to publish its `README.md` and `docs/` folder as a documentation site. The [Docs site demo](/demos/docs-site/) is the kit, built from its example repository.

It holds:

- Astro and Starlight, with Pagefind search and light and dark mode.
- The Fabric shell: the [full-height sidebar](/rules/sidebar-owns-left-edge/), the top bar with search, the page's section list on the left, and [collapsible, resizable panes](/rules/resizable-panes/).
- The [design tokens](/foundations/tokens/) in `src/styles/tokens.css`.
- A sync script that turns the repository's markdown into Starlight pages.
- Raw markdown for each page, and an `llms.txt` that lists it.

## Copy it

```sh
npx degit mvhenten/fabric/docs-kit docs-site
cd docs-site
npm install
```

Then set the two arguments of the `sync` script in `package.json`. The first is the source root, the directory that holds `README.md` and `docs/`. The second is the blob base URL, such as `https://github.com/<owner>/<repo>/blob/main`. A fresh copy points at its `example/` folder, so it builds before you change anything.

```sh
npm run dev          # sync, then serve
npm run build        # sync, then build
npm test             # node:test
npm run typecheck    # tsc
```

The sync runs before `dev` and `build`. After you edit a source doc during `npm run dev`, run `npm run sync` again. Node 22.18 or later runs the `.ts` scripts without a build step.

## How the repository becomes a site

The `README.md` becomes the home page at `/`. Each top-level `docs/<name>.md` becomes the page `/docs/<name>/`, so a page's URL mirrors its path in the repository. Subdirectories of `docs/` hold images only.

A page's title is the first `# ` heading in its file, and the sync removes that heading from the body. A file without one fails the build, and the error names the file. Source files carry no frontmatter, because GitHub renders frontmatter as a table.

The sidebar has two groups. "Start here" holds the home page. "Docs" lists the docs in the order the README first links them. Docs the README never links come last, sorted by file name.

The sync rewrites relative links so they work on the site:

- A link to a page's `.md` file, with or without an anchor, becomes a link relative to the page's URL. From `docs/deploy.md`, `../README.md#custom-connector` becomes `../../#custom-connector`.
- The sync copies a relative image beside the generated page, so its link keeps working.
- A link to any other file in the repository, such as `LICENSE`, becomes the blob base URL plus the file's path.
- A link to a path that does not exist fails the build. The error names the file and the link.
- Absolute URLs, bare `#anchors` and links inside code blocks stay as written.

The sync does not check anchors. A link to a heading that the target file lacks still builds.

## Markdown for agents

Each page's raw markdown sits at the page URL plus `index.md`. The site's `/llms.txt` lists those links, home first, then the docs in sidebar order.

## Make it yours

- Set the site title and the site URL in `astro.config.mjs`.
- Change the section icons in the `ICONS` map in `src/components/shell/Sidebar.astro`.
- Keep `src/styles/tokens.css` in step with the design system's copy.
