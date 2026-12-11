// One live sample by name, for its full-window route (see src/pages/samples/[file].astro).
import { lazy, Suspense, type ComponentType } from "react";

const samples = Object.fromEntries(
  Object.entries(import.meta.glob<{ default: ComponentType }>("../demos/*.tsx")).map(([path, load]) => [
    path.slice("../demos/".length, -".tsx".length),
    lazy(load),
  ]),
);

export default function SampleApp({ file }: { file: string }) {
  const Sample = samples[file];
  if (Sample === undefined) throw new Error(`There is no sample named "${file}" in src/demos`);
  return (
    <Suspense>
      <Sample />
    </Suspense>
  );
}
