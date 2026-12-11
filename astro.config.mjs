import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Pages serves the site from https://technischepartij.nl/fabric/ (the Pages html_url).
export default defineConfig({
  site: "https://technischepartij.nl",
  base: "/fabric",
  trailingSlash: "ignore",
  integrations: [
    starlight({
      title: "Fabric",
      description: "Matthijs's design system: tokens, UI rules, components and a starter kit.",
      customCss: ["./src/styles/global.css"],
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/mvhenten/fabric" }],
      sidebar: [
        { label: "Start here", items: ["index"] },
        { label: "Foundations", items: [{ autogenerate: { directory: "foundations" } }] },
        { label: "Rules and patterns", items: [{ autogenerate: { directory: "rules" } }] },
        { label: "Components", items: [{ autogenerate: { directory: "components" } }] },
        { label: "Building", items: [{ autogenerate: { directory: "building" } }] },
      ],
    }),
    react(),
  ],
  vite: { plugins: [tailwindcss()] },
});
