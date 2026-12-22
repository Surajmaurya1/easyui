"use client";

import * as React from "react";
import { animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "../../lib/utils";

export interface CarouselProps {
  /** Each child becomes one slide. */
  children: React.ReactNode;
  /** Space between slides in px. */
  gap?: number;
  /** Arrows and autoplay wrap from the last slide back to the first. */
  loop?: boolean;
  /** Advance automatically. `true` waits 5 seconds per slide, or pass milliseconds. */
  autoplay?: boolean | number;
  showArrows?: boolean;
  showDots?: boolean;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
  /** Sets the slide width, e.g. `basis-4/5 sm:basis-1/2`. Full width by default. */
  slideClassName?: string;
  "aria-label"?: string;
}

const DRAG_THRESHOLD = 5;

/** Scroll offsets the track can rest on. Trailing slides that share the end are merged. */
function measureSnaps(track: HTMLElement) {
  const limit = track.scrollWidth - track.clientWidth;
  const snaps: number[] = [];
  for (const slide of Array.from(track.children) as HTMLElement[]) {
    const at = Math.min(slide.offsetLeft, limit);
    if (!snaps.length || at - snaps[snaps.length - 1] > 2) snaps.push(at);
  }
  return snaps;
}

const nearest = (snaps: number[], position: number) =>
  snaps.reduce((best, at, i) => (Math.abs(at - position) < Math.abs(snaps[best] - position) ? i : best), 0);

export function Carousel({
  children,
  gap = 16,
  loop = false,
  autoplay = false,
  showArrows = true,
  showDots = true,
  defaultIndex = 0,
  onIndexChange,
  className,
  slideClassName,
  "aria-label": ariaLabel = "Carousel",
}: CarouselProps) {
  const slides = React.Children.toArray(children);
  const reduced = useReducedMotion();

  const [index, setIndex] = React.useState(defaultIndex);
  const [count, setCount] = React.useState(slides.length);
  const [playing, setPlaying] = React.useState(Boolean(autoplay));
  const [held, setHeld] = React.useState(false);

  const rootRef = React.useRef<HTMLElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const snapsRef = React.useRef<number[]>([]);
  const indexRef = React.useRef(defaultIndex);
  const motionRef = React.useRef<{ stop: () => void } | null>(null);
  const dragRef = React.useRef<{ x: number; left: number; moved: boolean; samples: [number, number][] } | null>(null);
  const suppressClick = React.useRef(false);
  const progress = useMotionValue(0);
  const inView = useInView(rootRef, { amount: 0.4 });

  const interval = typeof autoplay === "number" ? autoplay : 5000;
  const canAutoplay = Boolean(autoplay) && !reduced && count > 1;
  const running = canAutoplay && playing && !held && inView && (loop || index < count - 1);

  const onIndexChangeRef = React.useRef(onIndexChange);
  React.useEffect(() => {
    onIndexChangeRef.current = onIndexChange;
  });

  const select = React.useCallback(
    (next: number) => {
      if (next === indexRef.current) return;
      indexRef.current = next;
      progress.set(0);
      setIndex(next);
      onIndexChangeRef.current?.(next);
    },
    [progress]
  );

  /** Stops a running glide and hands scrolling back to the browser. */
  const release = React.useCallback(() => {
    motionRef.current?.stop();
    motionRef.current = null;
    if (trackRef.current) trackRef.current.style.scrollSnapType = "";
  }, []);

  const goTo = React.useCallback(
    (target: number, velocity = 0) => {
      const track = trackRef.current;
      const snaps = snapsRef.current;
      if (!track || !snaps.length) return;
      const next = Math.max(0, Math.min(snaps.length - 1, target));
      release();
      select(next);
      if (reduced) {
        track.scrollLeft = snaps[next];
        return;
      }
      // native snapping would fight the spring, so it is off until the glide lands
      track.style.scrollSnapType = "none";
      const glide = animate(track.scrollLeft, snaps[next], {
        type: "spring",
        stiffness: 260,
        damping: 34,
        restDelta: 0.5,
        restSpeed: 20,
        velocity,
        // an interrupted glide must not touch the one that replaced it
        onUpdate: (v) => {
          if (motionRef.current === glide) track.scrollLeft = v;
        },
        onComplete: () => {
          if (motionRef.current === glide) release();
        },
      });
      motionRef.current = glide;
    },
    [reduced, release, select]
  );

  const step = (dir: 1 | -1) => {
    const next = indexRef.current + dir;
    goTo(loop ? (next + count) % count : next);
  };

  React.useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      release();
      const snaps = measureSnaps(track);
      snapsRef.current = snaps;
      setCount(snaps.length);
      const i = Math.max(0, Math.min(indexRef.current, snaps.length - 1));
      track.scrollLeft = snaps[i] ?? 0;
      select(i);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => {
      observer.disconnect();
      motionRef.current?.stop();
    };
  }, [slides.length, gap, slideClassName, release, select]);

  useAnimationFrame((_, delta) => {
    if (!running || motionRef.current || dragRef.current?.moved) return;
    // a background tab reports one huge delta; count it as a single frame
    const next = progress.get() + Math.min(delta, 100) / interval;
    if (next >= 1) step(1);
    else progress.set(next);
  });

  const endDrag = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag?.moved) return;
    const now = performance.now();
    const recent = drag.samples.filter(([t]) => now - t < 100);
    const [first, last] = [recent[0], recent[recent.length - 1]];
    const velocity = first && last && last[0] > first[0] ? ((first[1] - last[1]) / (last[0] - first[0])) * 1000 : 0;
    const position = trackRef.current?.scrollLeft ?? 0;
    let target = nearest(snapsRef.current, position + velocity * 0.18);
    // a quick flick always moves at least one slide
    if (target === indexRef.current && Math.abs(velocity) > 300) target += Math.sign(velocity);
    goTo(target, velocity);
  };

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      className={cn("w-full text-left", className)}
    >
      <div className="overflow-hidden">
        <div
          ref={trackRef}
          role="group"
          aria-label={`${ariaLabel} slides`}
          tabIndex={0}
          onScroll={(e) => {
            // during a glide the destination is already selected
            if (!motionRef.current) select(nearest(snapsRef.current, e.currentTarget.scrollLeft));
          }}
          onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && release()}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === "ArrowRight") step(1);
            else if (e.key === "ArrowLeft") step(-1);
            else if (e.key === "Home") goTo(0);
            else if (e.key === "End") goTo(count - 1);
            else return;
            e.preventDefault();
          }}
          onPointerDown={(e) => {
            suppressClick.current = false;
            if (e.pointerType !== "mouse") {
              release();
              return;
            }
            if (e.button !== 0 || (e.target as HTMLElement).closest("input, textarea, select")) return;
            dragRef.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false, samples: [] };
          }}
          onPointerMove={(e) => {
            const drag = dragRef.current;
            if (!drag) return;
            if (!drag.moved) {
              if (Math.abs(e.clientX - drag.x) < DRAG_THRESHOLD) return;
              release();
              drag.moved = true;
              drag.x = e.clientX;
              drag.left = e.currentTarget.scrollLeft;
              suppressClick.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              e.currentTarget.style.scrollSnapType = "none";
            }
            drag.samples.push([performance.now(), e.clientX]);
            e.currentTarget.scrollLeft = drag.left - (e.clientX - drag.x);
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => {
            if (!dragRef.current?.moved) dragRef.current = null;
          }}
          onClickCapture={(e) => {
            if (!suppressClick.current) return;
            suppressClick.current = false;
            e.preventDefault();
            e.stopPropagation();
          }}
          onDragStart={(e) => e.preventDefault()}
          style={{ marginLeft: -gap }}
          className="peer relative flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none] active:cursor-grabbing active:select-none [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, i) => (
            <div
              key={React.isValidElement(slide) && slide.key !== null ? slide.key : i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              style={{ paddingLeft: gap }}
              className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", slideClassName)}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (showDots || showArrows || canAutoplay) && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="-ml-1 flex min-w-0 flex-wrap items-center">
            {showDots &&
              Array.from({ length: count }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => goTo(i)}
                  className="group/dot rounded-full px-1 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60"
                >
                  <motion.span
                    initial={false}
                    animate={{ width: i === index ? 24 : 6 }}
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                    className="relative block h-1.5 overflow-hidden rounded-full bg-neutral-300 transition-colors group-hover/dot:bg-neutral-400 dark:bg-neutral-700 dark:group-hover/dot:bg-neutral-600"
                  >
                    {i === index && (
                      <motion.span
                        // the active dot doubles as the autoplay timer
                        style={{ scaleX: canAutoplay && playing ? progress : 1 }}
                        className="absolute inset-0 origin-left rounded-full bg-neutral-900 dark:bg-neutral-100"
                      />
                    )}
                  </motion.span>
                </button>
              ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {canAutoplay && (
              <ControlButton label={playing ? "Pause autoplay" : "Start autoplay"} onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              </ControlButton>
            )}
            {showArrows && (
              <>
                <ControlButton label="Previous slide" disabled={!loop && index === 0} onClick={() => step(-1)}>
                  <ChevronLeft className="size-4" />
                </ControlButton>
                <ControlButton label="Next slide" disabled={!loop && index === count - 1} onClick={() => step(1)}>
                  <ChevronRight className="size-4" />
                </ControlButton>
              </>
            )}
          </div>
        </div>
      )}

      <span className="sr-only" aria-live={running ? "off" : "polite"}>
        {`Slide ${index + 1} of ${count}`}
      </span>
    </section>
  );
}

function ControlButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      // aria-disabled keeps keyboard focus on the button when the last slide is reached
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onClick()}
      className={cn(
        "grid size-9 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700 outline-none transition-[color,background-color,opacity,scale] focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300",
        disabled
          ? "cursor-default opacity-40"
          : "hover:bg-neutral-100 active:scale-95 dark:hover:bg-neutral-900"
      )}
    >
      {children}
    </button>
  );
}
