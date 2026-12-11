// The source of every live sample, so a page can show it and its raw .md can inline it.
const sources = import.meta.glob<string>("../demos/*.tsx", { query: "?raw", import: "default", eager: true });

export const demoSource = (name: string): string => {
  const source = sources[`../demos/${name}.tsx`];
  if (source === undefined) throw new Error(`There is no sample named "${name}" in src/demos`);
  return source;
};
