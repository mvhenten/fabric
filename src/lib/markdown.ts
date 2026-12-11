import type { CollectionEntry } from "astro:content";
import { demoSource } from "./demos";

// A page as plain markdown for agents: MDX imports dropped, and each live sample
// replaced by its source code.
export const toMarkdown = (entry: CollectionEntry<"docs">): string => {
  const body = (entry.body ?? "")
    .replace(/^import .*;?\n/gm, "")
    .replace(
      /<Sample file="([\w-]+)">[\s\S]*?<\/Sample>/g,
      (_, file: string) => `Live sample, \`src/demos/${file}.tsx\`:\n\n\`\`\`tsx\n${demoSource(file).trimEnd()}\n\`\`\``,
    )
    .trim();
  return `# ${entry.data.title}\n\n> ${entry.data.description}\n\n${body}\n`;
};

// The absolute URL of a page, as HTML or as raw markdown.
export const pageUrl = (id: string, site: URL, raw = false): string => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const path = id === "index" ? "" : id;
  return new URL(raw ? `${base}/${id}.md` : `${base}/${path}${path ? "/" : ""}`, site).href;
};
