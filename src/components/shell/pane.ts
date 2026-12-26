// A pane the viewer resizes by dragging its edge, or with the arrow keys on that edge.
// The width and the collapsed state persist per viewer in localStorage, under
// `fabric-<name>-width` and `fabric-<name>` ("collapsed" or "open").
// The head script in astro.config.mjs restores the site's panes before the first paint.

export const STEP = 16;

export const storedWidth = (name: string): number | undefined => {
  const width = Number(localStorage.getItem(`fabric-${name}-width`));
  return width > 0 ? width : undefined;
};

export const storedCollapsed = (name: string): boolean => localStorage.getItem(`fabric-${name}`) === "collapsed";

export const storeCollapsed = (name: string, collapsed: boolean) =>
  localStorage.setItem(`fabric-${name}`, collapsed ? "collapsed" : "open");

type Resize = {
  name: string;
  // The edge the handle sits on: "end" grows the pane to the right, "start" to the left.
  edge: "start" | "end";
  min: number;
  max: () => number;
  width: () => number;
  apply: (width: number) => void;
};

// Wires a handle (role="separator") to its pane. Returns the cleanup for React.
export function resizable(handle: HTMLElement, { name, edge, min, max, width, apply }: Resize): () => void {
  const sign = edge === "end" ? 1 : -1;
  const clamp = (w: number) => Math.round(Math.min(Math.max(w, min), Math.max(min, max())));
  const announce = (w: number) => {
    handle.setAttribute("aria-valuemax", String(clamp(Infinity)));
    handle.setAttribute("aria-valuenow", String(w));
  };
  const set = (w: number) => {
    apply(w);
    announce(w);
  };
  const save = () => localStorage.setItem(`fabric-${name}-width`, String(clamp(width())));

  handle.setAttribute("aria-valuemin", String(min));
  // Again on focus: the window may have changed size since.
  const measure = () => announce(Math.round(width()));
  measure();

  let release = () => {};
  const down = (event: PointerEvent) => {
    // One drag at a time: a second press leaves the first in charge.
    if (event.button !== 0 || "resizing" in document.documentElement.dataset) return;
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = width();
    handle.setPointerCapture(event.pointerId);
    document.documentElement.dataset.resizing = "";
    const move = (e: PointerEvent) => {
      if (e.pointerId === event.pointerId) set(clamp(startWidth + sign * (e.clientX - startX)));
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      release();
      save();
    };
    release = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("lostpointercapture", end);
      delete document.documentElement.dataset.resizing;
      release = () => {};
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("lostpointercapture", end);
  };
  const key = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -STEP, ArrowRight: STEP }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    set(clamp(width() + sign * step));
    save();
  };
  handle.addEventListener("pointerdown", down);
  handle.addEventListener("keydown", key);
  handle.addEventListener("focus", measure);
  return () => {
    release();
    handle.removeEventListener("pointerdown", down);
    handle.removeEventListener("keydown", key);
    handle.removeEventListener("focus", measure);
  };
}
