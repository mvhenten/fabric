import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { DEMO_APPS } from "./src/lib/demo-apps.mjs";

// Pages serves the site from https://fabric.technischepartij.nl/ (its custom domain).
export default defineConfig({
  site: "https://fabric.technischepartij.nl",
  base: "/",
  trailingSlash: "ignore",
  integrations: [
    starlight({
      title: "Fabric",
      description: "A design system: tokens, UI rules, components and a starter kit.",
      customCss: ["./src/styles/global.css"],
      components: {
        Header: "./src/components/shell/Header.astro",
        MobileMenuFooter: "./src/components/shell/MobileMenuFooter.astro",
        Sidebar: "./src/components/shell/Sidebar.astro",
        PageTitle: "./src/components/shell/PageTitle.astro",
        PageSidebar: "./src/components/shell/PageSidebar.astro",
        TwoColumnContent: "./src/components/shell/TwoColumnContent.astro",
      },
      head: [
        // Restore the panes' collapsed state and width before the first paint, so they
        // never jump (see src/components/shell/pane.ts).
        {
          tag: "script",
          content: `const root = document.documentElement;
const colorTheme = localStorage.getItem("fabric-color-theme");
if (colorTheme && colorTheme !== "fabric") root.dataset.colorTheme = colorTheme;
for (const pane of ["sidebar", "sections"]) {
  if (localStorage.getItem("fabric-" + pane) === "collapsed") root.dataset[pane] = "collapsed";
  const width = localStorage.getItem("fabric-" + pane + "-width");
  if (width) root.style.setProperty("--fabric-" + pane + "-width", width + "px");
}`,
        },
      ],
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/mvhenten/fabric" }],
      sidebar: [
        { label: "Start here", items: ["index"] },
        { label: "Foundations", items: [{ autogenerate: { directory: "foundations" } }] },
        { label: "Rules and patterns", items: [{ autogenerate: { directory: "rules" } }] },
        { label: "Components", items: [{ autogenerate: { directory: "components" } }] },
        { label: "Demos", items: DEMO_APPS },
        { label: "Building", items: [{ autogenerate: { directory: "building" } }] },
      ],
    }),
    react(),
  ],
  vite: { plugins: [tailwindcss()] },
});
