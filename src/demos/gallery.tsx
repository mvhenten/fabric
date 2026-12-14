import { Dialog } from "@base-ui/react/dialog"
import { ChevronLeftIcon, ChevronRightIcon, ImagesIcon, XIcon } from "lucide-react"
import { type PointerEvent, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "cn"

// An image is a URL, never a bundled file. `thumb` is an optional smaller variant for the
// hero and grid; the full-screen viewer always loads `src`.
export type GalleryImage = { src: string; thumb?: string; alt: string }

// A collection of images. "hero" shows the first image with the count; "grid" shows the
// first image large and the rest as thumbnails. A tap on any image opens the viewer there.
export function Gallery({
  images,
  label,
  layout = "grid",
  className,
}: {
  images: GalleryImage[]
  label: string
  layout?: "hero" | "grid"
  className?: string
}) {
  const [index, setIndex] = useState<number | null>(null)
  const focus = "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
  return (
    <>
      {layout === "hero" ? (
        <button
          type="button"
          aria-label={`Open the ${images.length} images of ${label}`}
          onClick={() => setIndex(0)}
          className={cn("relative block w-full", focus, className)}
        >
          <img src={images[0].thumb ?? images[0].src} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover" />
          <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-md bg-card/90 px-2 py-0.5 text-xs text-foreground tabular-nums">
            <ImagesIcon className="size-3.5" aria-hidden="true" />
            {images.length}
          </span>
        </button>
      ) : (
        <ul className={cn("grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-2", className)}>
          {images.map((image, i) => (
            <li key={image.src} className={cn(i === 0 && "col-span-full")}>
              <button
                type="button"
                aria-label={`Open image ${i + 1} of ${images.length}: ${image.alt}`}
                onClick={() => setIndex(i)}
                className={cn("block w-full overflow-hidden", i === 0 ? "rounded-lg" : "rounded-md", focus)}
              >
                <img src={image.thumb ?? image.src} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover hover:opacity-90" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <GalleryViewer images={images} label={label} index={index} onIndexChange={setIndex} />
    </>
  )
}

// The full-screen viewer. Swipe or use the arrow keys to move through the images; swipe
// down, Escape or Close to leave. Focus stays inside while it is open and returns to the
// image that opened it.
export function GalleryViewer({
  images,
  label,
  index,
  onIndexChange,
}: {
  images: GalleryImage[]
  label: string
  index: number | null
  onIndexChange: (index: number | null) => void
}) {
  // Keep the last image while the viewer fades out.
  const last = useRef(0)
  if (index !== null) last.current = index
  const shown = last.current
  const go = (to: number) => onIndexChange(Math.min(images.length - 1, Math.max(0, to)))

  // A drag follows the finger on one axis: sideways moves through the images, down closes.
  const start = useRef<{ x: number; y: number; axis?: "x" | "y" } | null>(null)
  const [drag, setDrag] = useState({ x: 0, y: 0 })
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return
    start.current = { x: event.clientX, y: event.clientY }
  }
  const move = (event: PointerEvent) => {
    const from = start.current
    if (!from) return
    const dx = event.clientX - from.x
    const dy = event.clientY - from.y
    if (!from.axis && Math.hypot(dx, dy) > 8) {
      // Capture only once it is a drag, so a tap still reaches the buttons.
      from.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (from.axis === "x") setDrag({ x: dx, y: 0 })
    if (from.axis === "y") setDrag({ x: 0, y: Math.max(0, dy) })
  }
  const up = (event: PointerEvent) => {
    const from = start.current
    start.current = null
    setDrag({ x: 0, y: 0 })
    if (!from || event.type === "pointercancel") return
    const dx = event.clientX - from.x
    const dy = event.clientY - from.y
    if (from.axis === "x" && Math.abs(dx) > 60) go(shown - Math.sign(dx))
    if (from.axis === "y" && dy > 100) onIndexChange(null)
  }
  const dragging = drag.x !== 0 || drag.y !== 0

  return (
    <Dialog.Root open={index !== null} onOpenChange={(open) => !open && onIndexChange(null)}>
      <Dialog.Portal>
        <Dialog.Popup
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") go(shown - 1)
            if (event.key === "ArrowRight") go(shown + 1)
          }}
          style={{ opacity: drag.y ? 1 - drag.y / 400 : undefined }}
          className="fixed inset-0 z-50 flex flex-col bg-background text-foreground outline-none motion-safe:transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
        >
          <header className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate font-label">{label}</Dialog.Title>
              <p className="text-sm text-muted-foreground tabular-nums" aria-hidden="true">
                {shown + 1} / {images.length}
              </p>
              <p className="sr-only" aria-live="polite">
                Image {shown + 1} of {images.length}: {images[shown].alt}
              </p>
            </div>
            <Dialog.Close render={<Button variant="secondary" size="icon-lg" className="pointer-coarse:size-11" aria-label="Close" />}>
              <XIcon />
            </Dialog.Close>
          </header>

          <div
            className="relative min-h-0 flex-1 touch-none overflow-hidden select-none"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <div
              className={cn("flex h-full", !dragging && "motion-safe:transition-transform motion-safe:duration-300")}
              style={{ transform: `translate3d(calc(${-shown * 100}% + ${drag.x}px), ${drag.y}px, 0)` }}
            >
              {images.map((image, i) => (
                <div key={image.src} aria-hidden={i !== shown} className="flex w-full shrink-0 items-center justify-center p-4 pt-0">
                  <img src={image.src} alt={image.alt} draggable={false} className="max-h-full max-w-full rounded-xl object-contain" />
                </div>
              ))}
            </div>
            <Button
              variant="secondary"
              size="icon-lg"
              aria-label="Previous image"
              disabled={shown === 0}
              onClick={() => go(shown - 1)}
              className="absolute top-1/2 left-4 -translate-y-1/2 pointer-coarse:hidden"
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="secondary"
              size="icon-lg"
              aria-label="Next image"
              disabled={shown === images.length - 1}
              onClick={() => go(shown + 1)}
              className="absolute top-1/2 right-4 -translate-y-1/2 pointer-coarse:hidden"
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const photo = (name: string, alt: string) => ({
  thumb: `/images/${name}-thumb.jpg`,
  src: `/images/${name}.jpg`,
  alt,
})
const CABIN = [
  photo("cabin-front", "Pale oval above a mauve field"),
  photo("cabin-living", "Pale oval above a brown field"),
  photo("cabin-bedroom", "Green and violet bands"),
  photo("cabin-bathroom", "Pale oval above a violet field"),
  photo("cabin-garden", "Tan and green bands"),
  photo("cabin-evening", "Small pale oval above a brown field"),
]
const MILL = [
  photo("mill-front", "Pale oval above a teal field"),
  photo("mill-wheel", "Pale oval above a blue field"),
  photo("mill-room", "Pale oval above a violet band"),
  photo("mill-meadow", "Blue, mauve and brown bands"),
]

export default function GallerySample() {
  return (
    <div className="@container">
      <div className="grid gap-8 p-6 @2xl:grid-cols-[16rem_minmax(0,1fr)]">
        <section className="grid content-start gap-2">
          <h3 className="font-label">Hero</h3>
          <article className="overflow-hidden rounded-lg bg-card shadow-xs">
            <Gallery images={MILL} label="The old mill" layout="hero" />
            <p className="p-4 text-sm">The old mill</p>
          </article>
        </section>
        <section className="grid content-start gap-2">
          <h3 className="font-label">Grid</h3>
          <Gallery images={CABIN} label="The cabin" className="max-w-lg" />
        </section>
      </div>
    </div>
  )
}
