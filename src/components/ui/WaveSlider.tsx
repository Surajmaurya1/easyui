'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

/* -------------------------------------------------------------------------- */
/*  WaveSlider — a range with no thumb: a row of thin bars, solid up to the   */
/*  value and faint after it, with the reading beside them. Drag slowly and   */
/*  the bars simply fill; drag fast and every bar the value sweeps past       */
/*  springs up into a wake and settles back smoothly.                         */
/*                                                                            */
/*  One file · deps: react 19, tailwindcss · light + dark.                    */
/* -------------------------------------------------------------------------- */

const H = 20; // bar height at rest, px
const BAR = 3; // bar width, px
const GAP = 4; // gap between bars, px

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function snapValue(raw: number, min: number, max: number, step: number): number {
  const span = max - min;
  if (span <= 0) return min;
  const safeStep = step > 0 ? step : 1;
  const clamped = clamp(raw, min, max);
  const stepped = Math.round((clamped - min) / safeStep) * safeStep + min;
  return Number(clamp(stepped, min, max).toFixed(6));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export interface WaveSliderProps {
  /** Controlled value. Omit to use uncontrolled mode. */
  value?: number;
  /** Initial value for uncontrolled mode. Default: 50. */
  defaultValue?: number;
  /** Minimum value. Default: 0. */
  min?: number;
  /** Maximum value. Default: 100. */
  max?: number;
  /** Step increment. Default: 1. */
  step?: number;
  /** How many bars make the track (12..64). Default: 36. */
  bars?: number;
  /** How high the wake rises (0..100). Default: 60. */
  wake?: number;
  /** Show the reading beside the bars. Default: true. */
  showValue?: boolean;
  /** Custom formatter for the visible reading and `aria-valuetext`. */
  formatValue?: (value: number) => string;
  /** Called whenever the value changes. */
  onChange?: (value: number) => void;
  /** Called when a drag interaction ends. */
  onChangeEnd?: (value: number) => void;
  /** Accessible label for the slider. Default: "Value". */
  label?: string;
  /** Disables all interaction. */
  disabled?: boolean;
  className?: string;
}

export const WaveSlider: React.FC<WaveSliderProps> = ({
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  bars = 36,
  wake = 60,
  showValue = true,
  formatValue,
  onChange,
  onChangeEnd,
  label = 'Value',
  disabled = false,
  className,
}) => {
  const n = Math.round(clamp(bars, 12, 64));
  const span = max - min;

  const [internalValue, setInternalValue] = useState(() =>
    snapValue(defaultValue, min, max, step),
  );
  const isControlled = value !== undefined;
  const currentValue = snapValue(isControlled ? value : internalValue, min, max, step);
  const fraction = span > 0 ? clamp((currentValue - min) / span, 0, 1) : 0;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const els = useRef<Array<HTMLSpanElement | null>>([]);
  const st = useRef({
    energy: new Float32Array(n),
    down: false,
    lastX: 0,
    lastT: 0,
    speed: 0,
    raf: 0,
    at: fraction,
    lastBar: -1,
  });

  const knob = useRef(wake);
  knob.current = wake;
  const valueRef = useRef(currentValue);
  valueRef.current = currentValue;

  /* a new bar count is a new row */
  useEffect(() => {
    st.current.energy = new Float32Array(n);
    els.current.length = n;
  }, [n]);

  /* keep internal fraction aligned when controlled value updates externally */
  useEffect(() => {
    if (!st.current.down) {
      st.current.at = fraction;
    }
  }, [fraction]);

  const loop = useCallback(() => {
    const s = st.current;
    if (s.raf) return;
    let prev = performance.now();
    const run = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      let live = false;
      const fall = Math.exp(-dt * 6.5);
      for (let i = 0; i < s.energy.length; i += 1) {
        s.energy[i] *= fall;
        if (s.energy[i] < 0.002) s.energy[i] = 0;
        else live = true;
        const b = els.current[i];
        /* up to 2.6 times as tall at the very top of the wake */
        if (b) b.style.transform = `scaleY(${(1 + s.energy[i] * 1.6).toFixed(3)})`;
      }
      s.raf = live || s.down ? requestAnimationFrame(run) : 0;
    };
    s.raf = requestAnimationFrame(run);
  }, []);

  useEffect(() => {
    const refState = st.current;
    return () => cancelAnimationFrame(refState.raf);
  }, []);

  /* move the value to a fraction, waking every bar it passes */
  const to = useCallback(
    (rawFraction: number, speed: number) => {
      if (disabled) return;
      const s = st.current;
      const f = clamp(rawFraction, 0, 1);
      const from = s.at;
      s.at = f;

      const a = Math.round(from * (n - 1));
      const b = Math.round(f * (n - 1));
      /* drag speed saturates smoothly and scales with wake */
      const push = prefersReducedMotion()
        ? 0
        : (1 - Math.exp(-speed / 900)) * (clamp(knob.current, 0, 100) / 60);
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      for (let i = lo; i <= hi; i += 1) {
        s.energy[i] = Math.max(s.energy[i], push);
      }
      if (b !== s.lastBar) {
        s.lastBar = b;
      }

      const nextValue = snapValue(min + f * span, min, max, step);
      if (nextValue !== valueRef.current) {
        valueRef.current = nextValue;
        if (!isControlled) setInternalValue(nextValue);
        onChange?.(nextValue);
      }
      if (push > 0 || s.raf) loop();
    },
    [disabled, isControlled, loop, max, min, n, onChange, span, step],
  );

  const fracFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return st.current.at;
    return (clientX - rect.left) / rect.width;
  };

  const lit = Math.round(fraction * (n - 1));
  const displayValue = formatValue ? formatValue(currentValue) : String(Math.round(currentValue));

  return (
    <div
      className={cx(
        'inline-flex select-none items-center gap-4 p-4 text-neutral-900 antialiased dark:text-neutral-100',
        disabled && 'opacity-45',
        className,
      )}
    >
      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-valuetext={displayValue}
        aria-disabled={disabled || undefined}
        style={{ width: n * (BAR + GAP) - GAP, height: H * 2.6 }}
        className={cx(
          'flex items-center gap-[4px] rounded-md select-none touch-none [-webkit-tap-highlight-color:transparent]',
          'outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        )}
        onPointerDown={(e) => {
          if (disabled) return;
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.preventDefault();
          const s = st.current;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* scripted pointer */
          }
          s.down = true;
          s.lastX = e.clientX;
          s.lastT = performance.now();
          s.speed = 0;
          to(fracFromClientX(e.clientX), 0);
        }}
        onPointerMove={(e) => {
          const s = st.current;
          if (!s.down || disabled) return;
          const now = performance.now();
          const dt = Math.max(0.008, (now - s.lastT) / 1000);
          /* speed in px per second, smoothed so one jittery frame cannot fake a fling */
          const v = Math.abs(e.clientX - s.lastX) / dt;
          s.speed = s.speed * 0.5 + v * 0.5;
          s.lastX = e.clientX;
          s.lastT = now;
          to(fracFromClientX(e.clientX), s.speed);
        }}
        onPointerUp={(e) => {
          if (!st.current.down) return;
          st.current.down = false;
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            /* never captured */
          }
          onChangeEnd?.(valueRef.current);
        }}
        onPointerCancel={() => {
          st.current.down = false;
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          const s = step > 0 ? step : 1;
          const delta = e.shiftKey ? s * 10 : s;
          let next: number | null = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = currentValue + delta;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = currentValue - delta;
          if (e.key === 'PageUp') next = currentValue + s * 10;
          if (e.key === 'PageDown') next = currentValue - s * 10;
          if (e.key === 'Home') next = min;
          if (e.key === 'End') next = max;
          if (next === null) return;
          e.preventDefault();
          const nextFrac = span > 0 ? (clamp(next, min, max) - min) / span : 0;
          /* a key press is a small, quick step: a little wake */
          to(nextFrac, 600);
        }}
      >
        {Array.from({ length: n }, (_, i) => {
          const isLit = fraction > 0 && i <= lit;
          return (
            <span
              key={i}
              ref={(b) => {
                els.current[i] = b;
              }}
              data-on={isLit || undefined}
              style={{ height: H, width: BAR }}
              className={cx(
                'flex-none origin-center rounded-[3px] transition-colors duration-150',
                isLit
                  ? 'bg-neutral-900 dark:bg-neutral-100'
                  : 'bg-neutral-900/25 dark:bg-white/25',
              )}
            />
          );
        })}
      </div>

      {showValue && (
        <span className="min-w-[3ch] text-[14px] font-medium tracking-[-0.01em] tabular-nums text-neutral-900/75 dark:text-neutral-100/75">
          {displayValue}
        </span>
      )}
    </div>
  );
};

export const WakeSlider = WaveSlider;
export default WaveSlider;
