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
      description: "Matthijs's design system: tokens, UI rules, components and a starter kit.",
      customCss: ["./src/styles/global.css"],
      components: {
        Sidebar: "./src/components/shell/Sidebar.astro",
        PageTitle: "./src/components/shell/PageTitle.astro",
        PageSidebar: "./src/components/shell/PageSidebar.astro",
        TwoColumnContent: "./src/components/shell/TwoColumnContent.astro",
      },
      head: [
        // Restore the collapsed sidebar before the first paint, so it never jumps.
        {
          tag: "script",
          content: `if (localStorage.getItem("fabric-sidebar") === "collapsed") document.documentElement.dataset.sidebar = "collapsed";`,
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
