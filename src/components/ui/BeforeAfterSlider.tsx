'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/* -------------------------------------------------------------------------- */
/*  BeforeAfterSlider — compare two images across a quiet divider.            */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, tailwindcss · light + dark.     */
/* -------------------------------------------------------------------------- */

export type BeforeAfterSliderOrientation = 'horizontal' | 'vertical';

export interface BeforeAfterImage {
  /** Image URL. Use matching dimensions on both sides for a true comparison. */
  src: string;
  alt: string;
  /** Optional corner label. Defaults to "Before" / "After". */
  label?: string;
  /** Extra classes applied to the image. */
  imageClassName?: string;
}

export interface BeforeAfterSliderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  before: BeforeAfterImage;
  after: BeforeAfterImage;
  orientation?: BeforeAfterSliderOrientation;
  /** Starting divider position from 0 to 100. Default: 50. */
  initialPosition?: number;
  showLabels?: boolean;
  /** Show the percentage badge on hover, drag, or keyboard focus. Default: true. */
  showPercentage?: boolean;
  aspectRatio?: number | string;
  onChange?: (position: number) => void;
  className?: string;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const clampPosition = (value: number) => {
  if (!Number.isFinite(value)) return 50;
  return Math.min(100, Math.max(0, value));
};

function ChevronPair({ vertical }: { vertical: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cx('h-3.5 w-3.5', vertical && 'rotate-90')}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 7-5 5 5 5" />
      <path d="m15 7 5 5-5 5" />
    </svg>
  );
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  before,
  after,
  orientation = 'horizontal',
  initialPosition = 50,
  showLabels = true,
  showPercentage = true,
  aspectRatio,
  onChange,
  className,
  ...props
}) => {
  const reduceMotion = useReducedMotion() ?? false;
  const isVertical = orientation === 'vertical';
  const resetPosition = clampPosition(initialPosition);

  const [position, setPosition] = useState(() => clampPosition(initialPosition));
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);
  const positionRef = useRef(position);
  positionRef.current = position;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const instructionsId = useId();
  const beforeLabel = before.label ?? 'Before';
  const afterLabel = after.label ?? 'After';
  const displayPosition = Math.round(position);
  const readoutVisible = showPercentage && (hovered || dragging || focused);
  const ratio = aspectRatio ?? (isVertical ? 4 / 5 : 16 / 10);

  const commitPosition = useCallback((next: number) => {
    const clamped = clampPosition(next);
    if (clamped === positionRef.current) return;
    positionRef.current = clamped;
    setPosition(clamped);
    onChangeRef.current?.(clamped);
  }, []);

  useEffect(() => {
    const next = clampPosition(initialPosition);
    positionRef.current = next;
    setPosition(next);
  }, [initialPosition]);

  const positionFromPointer = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const stage = stageRef.current;
      if (!stage) return positionRef.current;
      const rect = stage.getBoundingClientRect();
      const raw = isVertical
        ? ((event.clientY - rect.top) / rect.height) * 100
        : ((event.clientX - rect.left) / rect.width) * 100;
      return clampPosition(raw);
    },
    [isVertical],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    activePointer.current = event.pointerId;
    stage.setPointerCapture(event.pointerId);
    setDragging(true);
    setHovered(true);
    commitPosition(positionFromPointer(event));
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;
    commitPosition(positionFromPointer(event));
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    setDragging(false);
    if (event.pointerType !== 'mouse') setHovered(false);
    const stage = stageRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) {
      stage.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const decreaseKeys = isVertical ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft', 'ArrowDown'];
    const increaseKeys = isVertical ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight', 'ArrowUp'];
    const step = event.shiftKey ? 10 : 1;

    let next: number | null = null;
    if (decreaseKeys.includes(event.key)) next = positionRef.current - step;
    else if (increaseKeys.includes(event.key)) next = positionRef.current + step;
    else if (event.key === 'PageUp') next = positionRef.current + 10;
    else if (event.key === 'PageDown') next = positionRef.current - 10;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 100;

    if (next === null) return;
    event.preventDefault();
    commitPosition(next);
  };

  const timing = reduceMotion || dragging ? 'none' : '300ms cubic-bezier(0.23, 1, 0.32, 1)';
  const inset = 22;

  const handleStyle: React.CSSProperties = isVertical
    ? {
        left: '50%',
        top: `clamp(${inset}px, ${position}%, calc(100% - ${inset}px))`,
        transform: 'translate(-50%, -50%)',
        transition: timing === 'none' ? 'none' : `top ${timing}`,
      }
    : {
        left: `clamp(${inset}px, ${position}%, calc(100% - ${inset}px))`,
        top: '50%',
        transform: 'translate(-50%, -50%)',
        transition: timing === 'none' ? 'none' : `left ${timing}`,
      };

  const dividerStyle: React.CSSProperties = isVertical
    ? { top: `${position}%`, transition: timing === 'none' ? 'none' : `top ${timing}` }
    : { left: `${position}%`, transition: timing === 'none' ? 'none' : `left ${timing}` };

  const revealStyle: React.CSSProperties = {
    clipPath: isVertical ? `inset(0 0 ${100 - position}% 0)` : `inset(0 ${100 - position}% 0 0)`,
    transition: timing === 'none' ? 'none' : `clip-path ${timing}`,
    willChange: 'clip-path',
  };

  const handleScale = reduceMotion ? 1 : dragging ? 1.08 : hovered ? 1.04 : 1;

  return (
    <div
      className={cx('w-full select-none antialiased', className)}
      role="group"
      aria-label="Before and after image comparison"
      {...props}
    >
      <div
        ref={stageRef}
        data-orientation={orientation}
        className={cx(
          'relative w-full overflow-hidden rounded-[20px] bg-neutral-100 ring-1 ring-black/[0.08] dark:bg-[#0f0f10] dark:ring-white/[0.09]',
          isVertical ? 'cursor-ns-resize touch-pan-x' : 'cursor-ew-resize touch-pan-y',
        )}
        style={{
          aspectRatio: String(ratio),
          boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 18px 36px -28px rgba(0,0,0,0.2)',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={(event) => {
          if (activePointer.current !== event.pointerId) return;
          activePointer.current = null;
          setDragging(false);
        }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          if (activePointer.current !== null) return;
          setHovered(false);
        }}
        onDoubleClick={() => commitPosition(resetPosition)}
      >
        <img
          src={after.src}
          alt={after.alt}
          draggable={false}
          loading="lazy"
          decoding="async"
          className={cx(
            'pointer-events-none absolute inset-0 h-full w-full select-none object-cover',
            after.imageClassName,
          )}
        />

        <div className="pointer-events-none absolute inset-0" style={revealStyle}>
          <img
            src={before.src}
            alt={before.alt}
            draggable={false}
            loading="lazy"
            decoding="async"
            className={cx(
              'absolute inset-0 h-full w-full select-none object-cover',
              before.imageClassName,
            )}
          />
        </div>

        <div
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute z-10 bg-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.12)]',
            isVertical
              ? 'left-0 right-0 h-px -translate-y-1/2'
              : 'bottom-0 top-0 w-px -translate-x-1/2',
          )}
          style={dividerStyle}
        />

        {showLabels && (
          <>
            <span className="pointer-events-none absolute left-3 top-3 z-20 inline-flex select-none items-center rounded-full bg-black/45 px-2.5 py-1 text-[11.5px] font-medium text-white/95 ring-1 ring-white/15 backdrop-blur-md">
              {beforeLabel}
            </span>
            <span
              className={cx(
                'pointer-events-none absolute z-20 inline-flex select-none items-center rounded-full bg-black/45 px-2.5 py-1 text-[11.5px] font-medium text-white/95 ring-1 ring-white/15 backdrop-blur-md',
                isVertical ? 'bottom-3 left-3' : 'right-3 top-3',
              )}
            >
              {afterLabel}
            </span>
          </>
        )}

        <div className="pointer-events-none absolute z-20" style={handleStyle}>
          <div className="relative flex items-center justify-center">
            <motion.div
              role="slider"
              tabIndex={0}
              aria-label="Image comparison divider"
              aria-orientation={orientation}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={displayPosition}
              aria-valuetext={`Divider at ${displayPosition} percent`}
              aria-describedby={instructionsId}
              onPointerEnter={() => setHovered(true)}
              onPointerLeave={() => setHovered(false)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={handleKeyDown}
              animate={{ scale: handleScale }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
              className="pointer-events-auto flex h-8 w-8 cursor-grab touch-none select-none items-center justify-center rounded-full bg-white text-neutral-900 shadow-[0_2px_10px_rgba(0,0,0,0.22)] ring-1 ring-black/10 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 focus-visible:ring-offset-2 focus-visible:ring-offset-black/25 active:cursor-grabbing"
            >
              <ChevronPair vertical={isVertical} />
            </motion.div>

            <div
              className={cx(
                'pointer-events-none absolute',
                isVertical
                  ? 'left-full top-1/2 -translate-y-1/2 pl-2.5'
                  : position < 16
                    ? 'bottom-full left-0 pb-2.5'
                    : position > 84
                      ? 'bottom-full right-0 pb-2.5'
                      : 'bottom-full left-1/2 -translate-x-1/2 pb-2.5',
              )}
            >
              <AnimatePresence>
                {readoutVisible && (
                  <motion.div
                    key="readout"
                    aria-hidden="true"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
                    className="rounded-full bg-white px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-neutral-900 shadow-sm ring-1 ring-black/[0.08] dark:bg-[#121213] dark:text-neutral-100 dark:ring-white/[0.1]"
                  >
                    {displayPosition}%
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <p id={instructionsId} className="sr-only">
          Drag the divider or use the arrow keys to compare the images. Hold Shift for larger
          steps. Press Home or End to jump to either side. Double-click to reset.
        </p>
      </div>
    </div>
  );
};

export default BeforeAfterSlider;
