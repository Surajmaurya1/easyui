'use client';

import React, { useEffect, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

/* -------------------------------------------------------------------------- */
/*  ContextMeter — proportional context-window meter with inspectable rows    */
/*  and a built-in compact action.                                            */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, tailwindcss · light + dark.     */
/* -------------------------------------------------------------------------- */

export interface ContextMeterBreakdownItem {
  id?: string;
  label: string;
  tokens: number;
  color?: string;
}

export interface ContextMeterThresholds {
  warning: number;
  critical: number;
}

export interface ContextMeterProps {
  /** Controlled used-token count. Derived from `breakdown` when omitted. */
  used?: number;
  /** Initial used-token count when neither `used` nor `breakdown` is given. */
  defaultUsed?: number;
  /** Total context capacity in tokens. Default: 200,000. */
  total?: number;
  /** Header title. Default: "Context". */
  label?: string;
  /** Optional model name badge beside the title. */
  model?: string;
  /** Token categories rendered as proportional segments and inspectable rows. */
  breakdown?: ContextMeterBreakdownItem[];
  /** Label for the top-right action button when `onCompact` is provided. */
  compactLabel?: string;
  /** Renders the top-right action button and fires when clicked. */
  onCompact?: () => void;
  /** Disables the top-right action button while keeping inspection active. */
  compactDisabled?: boolean;
  /** Show the remaining-capacity block at the end of the bar. Default: true. */
  showRemaining?: boolean;
  /** Warning and critical percentages. Defaults: 70 / 90. */
  thresholds?: Partial<ContextMeterThresholds>;
  className?: string;
}

const DEFAULT_TOTAL = 200_000;
const DEFAULT_THRESHOLDS: ContextMeterThresholds = { warning: 70, critical: 90 };
const PALETTE = ['#6d7cff', '#34d1bf', '#ffb44c', '#a78bfa', '#ff6b8b', '#5ac8fa'];

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

function formatCompactTokens(tokens: number): string {
  const safe = Number.isFinite(tokens) ? Math.max(0, tokens) : 0;
  if (safe >= 1_000_000) {
    const val = safe / 1_000_000;
    return `${Number.isInteger(val) ? val : val.toFixed(1)}M`;
  }
  if (safe >= 1_000) {
    const val = safe / 1_000;
    return `${Math.abs(val - Math.round(val)) < 0.05 ? Math.round(val) : val.toFixed(1)}K`;
  }
  return String(Math.round(safe));
}

function AnimatedTokenNumber({ value }: { value: number }) {
  const reduceMotion = useReducedMotion();
  const safeTarget = Number.isFinite(value) ? Math.max(0, value) : 0;
  const mv = useMotionValue(safeTarget);
  const text = useTransform(mv, (v) =>
    formatCompactTokens(Number.isFinite(v) ? v : safeTarget),
  );

  useEffect(() => {
    if (reduceMotion || mv.get() === safeTarget) {
      mv.jump(safeTarget);
      return;
    }
    const controls = animate(mv, safeTarget, {
      duration: 0.45,
      ease: [0.23, 1, 0.32, 1],
    });
    return () => controls.stop();
  }, [mv, reduceMotion, safeTarget]);

  return <motion.span className="tabular-nums">{text}</motion.span>;
}

function CompactIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3 w-3 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.5 2.5v3h-3M10.5 13.5v-3h3M2.5 5.5l3-3M13.5 10.5l-3 3" />
    </svg>
  );
}

export const ContextMeter: React.FC<ContextMeterProps> = ({
  used,
  defaultUsed = 0,
  total = DEFAULT_TOTAL,
  label = 'Context',
  model,
  breakdown,
  compactLabel = 'Compact',
  onCompact,
  compactDisabled = false,
  showRemaining = true,
  thresholds,
  className,
}) => {
  const reduceMotion = useReducedMotion() ?? false;
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);

  const safeTotal = typeof total === 'number' && Number.isFinite(total) && total > 0 ? total : 0;

  const normalizedSegments = (breakdown ?? [])
    .filter((item) => Number.isFinite(item.tokens) && item.tokens > 0 && item.label.trim().length > 0)
    .map((item, index) => ({
      key: item.id ?? `${item.label}-${index}`,
      label: item.label.trim(),
      tokens: item.tokens,
      color: item.color ?? PALETTE[index % PALETTE.length],
    }));

  const breakdownSum = normalizedSegments.reduce((sum, item) => sum + item.tokens, 0);
  const rawUsed =
    typeof used === 'number' && Number.isFinite(used)
      ? used
      : normalizedSegments.length > 0
        ? breakdownSum
        : defaultUsed;
  const safeUsed = clamp(Number.isFinite(rawUsed) ? rawUsed : 0, 0, safeTotal);
  const remaining = Math.max(0, safeTotal - safeUsed);
  const usedPercent = safeTotal > 0 ? (safeUsed / safeTotal) * 100 : 0;

  const warningThreshold = clamp(thresholds?.warning ?? DEFAULT_THRESHOLDS.warning, 0, 100);
  const criticalThreshold = Math.max(
    warningThreshold,
    clamp(thresholds?.critical ?? DEFAULT_THRESHOLDS.critical, 0, 100),
  );
  const statusTone =
    usedPercent >= criticalThreshold
      ? 'critical'
      : usedPercent >= warningThreshold
        ? 'warning'
        : 'neutral';

  const activeKey = hoveredKey ?? pinnedKey;
  const inspectingFree = activeKey === '__free__';

  const scaleFactor =
    normalizedSegments.length > 0 && breakdownSum > safeUsed && breakdownSum > 0
      ? safeUsed / breakdownSum
      : 1;

  const segmentsWithWidth =
    normalizedSegments.length > 0
      ? normalizedSegments.map((seg) => {
        const effectiveTokens = seg.tokens * scaleFactor;
        const pct = safeTotal > 0 ? (effectiveTokens / safeTotal) * 100 : 0;
        return { ...seg, effectiveTokens, pct };
      })
      : safeUsed > 0
        ? [
          {
            key: '__used__',
            label: 'Used',
            tokens: safeUsed,
            effectiveTokens: safeUsed,
            pct: usedPercent,
            color:
              statusTone === 'critical'
                ? '#ff6b8b'
                : statusTone === 'warning'
                  ? '#ffb44c'
                  : '#6d7cff',
          },
        ]
        : [];

  const activeSegment = segmentsWithWidth.find((seg) => seg.key === activeKey) ?? null;

  const remainingPct = safeTotal > 0 ? (remaining / safeTotal) * 100 : 0;

  const heroTokens = activeSegment
    ? activeSegment.effectiveTokens
    : inspectingFree
      ? remaining
      : safeUsed;

  const heroSubtext = activeSegment
    ? `${activeSegment.label} · ${Math.round(activeSegment.pct)}%`
    : inspectingFree
      ? `free · ${Math.round(remainingPct)}%`
      : `/ ${formatCompactTokens(safeTotal)}`;

  const rightSummary = activeSegment
    ? `${Math.round((activeSegment.effectiveTokens / Math.max(safeUsed, 1)) * 100)}% of used`
    : `${formatCompactTokens(remaining)} free`;

  const valueText = `${formatCompactTokens(safeUsed)} of ${formatCompactTokens(safeTotal)} tokens used (${usedPercent.toFixed(
    1,
  )}%). ${formatCompactTokens(remaining)} remaining.`;

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 260, damping: 28, mass: 0.75 };

  const togglePin = (key: string) => {
    setPinnedKey((prev) => (prev === key ? null : key));
  };

  return (
    <div
      role="region"
      aria-label={`${label} window usage`}
      onMouseLeave={() => setHoveredKey(null)}
      className={cx(
        'w-full max-w-[360px] select-none rounded-2xl bg-white p-4 ring-1 ring-black/[0.08] antialiased transition-[box-shadow] duration-200 dark:bg-[#0b0b0c] dark:ring-white/[0.08]',
        '[@media(hover:hover)]:hover:ring-black/15 dark:[@media(hover:hover)]:hover:ring-white/15',
        className,
      )}
      style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 18px 36px -28px rgba(0,0,0,0.2)' }}
    >
      <div
        role="progressbar"
        aria-label={`${label} usage`}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={safeUsed}
        aria-valuetext={valueText}
        className="sr-only"
      >
        {valueText}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-[12.5px] font-medium text-neutral-500 dark:text-neutral-400">
            {label}
          </span>
          {model?.trim() && (
            <span className="truncate rounded-md bg-black/[0.045] px-1.5 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300">
              {model.trim()}
            </span>
          )}
          <span
            className={cx(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums',
              statusTone === 'critical'
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                : statusTone === 'warning'
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'bg-black/[0.045] text-neutral-600 dark:bg-white/[0.06] dark:text-neutral-400',
            )}
          >
            {Math.round(usedPercent)}%
          </span>
        </div>

        {onCompact && (
          <button
            type="button"
            disabled={compactDisabled}
            onClick={onCompact}
            className={cx(
              'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium transition-[background-color,transform,opacity] duration-150 [-webkit-tap-highlight-color:transparent]',
              'bg-black/[0.04] text-neutral-700 ring-1 ring-black/[0.06] [@media(hover:hover)]:hover:bg-black/[0.08] [@media(hover:hover)]:hover:text-neutral-900',
              'dark:bg-white/[0.06] dark:text-neutral-200 dark:ring-white/[0.08] dark:[@media(hover:hover)]:hover:bg-white/[0.11] dark:[@media(hover:hover)]:hover:text-white',
              'active:scale-[0.96] disabled:pointer-events-none disabled:opacity-45',
              'outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 cursor-pointer',
            )}
          >
            <CompactIcon />
            <span>{compactLabel}</span>
          </button>
        )}
      </div>

      {/* Hero Row */}
      <div className="mt-2.5 flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[28px] font-semibold leading-none tracking-[-0.035em] text-neutral-900 dark:text-neutral-50">
            <AnimatedTokenNumber value={heroTokens} />
          </span>
          <span className="flex items-center gap-1.5 text-[12.5px] text-neutral-500 dark:text-neutral-400">
            {activeSegment && (
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: activeSegment.color }}
              />
            )}
            <span className="tabular-nums">{heroSubtext}</span>
          </span>
        </div>

        <span className="shrink-0 text-[12px] tabular-nums text-neutral-400 dark:text-neutral-500">
          {rightSummary}
        </span>
      </div>

      {/* Sleek Segmented Bar */}
      <div className="mt-3.5 flex h-2.5 w-full items-stretch gap-1">
        {segmentsWithWidth.map((seg) => {
          const isActive = activeKey === seg.key;
          const isDimmed = activeKey !== null && !isActive;

          return (
            <motion.button
              key={seg.key}
              type="button"
              aria-label={`${seg.label}: ${formatCompactTokens(seg.effectiveTokens)} tokens (${Math.round(
                seg.pct,
              )}%)`}
              aria-pressed={pinnedKey === seg.key}
              onMouseEnter={() => setHoveredKey(seg.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onFocus={() => setHoveredKey(seg.key)}
              onBlur={() => setHoveredKey(null)}
              onClick={() => togglePin(seg.key)}
              initial={false}
              animate={{
                flexGrow: Math.max(seg.pct, 0.5),
                opacity: isDimmed ? 0.3 : 1,
                scaleY: isActive && !reduceMotion ? 1.3 : 1,
              }}
              transition={spring}
              style={{
                flexBasis: 0,
                minWidth: 5,
                backgroundColor: seg.color,
              }}
              className="h-full cursor-pointer rounded-full outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 [-webkit-tap-highlight-color:transparent]"
            />
          );
        })}

        {showRemaining && remainingPct > 0.2 && (
          <motion.button
            type="button"
            aria-label={`Remaining capacity: ${formatCompactTokens(remaining)} tokens`}
            aria-pressed={pinnedKey === '__free__'}
            onMouseEnter={() => setHoveredKey('__free__')}
            onMouseLeave={() => setHoveredKey(null)}
            onFocus={() => setHoveredKey('__free__')}
            onBlur={() => setHoveredKey(null)}
            onClick={() => togglePin('__free__')}
            initial={false}
            animate={{
              flexGrow: Math.max(remainingPct, 1),
              opacity: activeKey !== null && !inspectingFree ? 0.45 : 1,
            }}
            transition={spring}
            style={{ flexBasis: 0, minWidth: 8 }}
            className="h-full cursor-pointer rounded-full bg-black/[0.06] outline-none transition-colors hover:bg-black/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] dark:focus-visible:ring-white/40 [-webkit-tap-highlight-color:transparent]"
          />
        )}
      </div>

      {/* Hairline Breakdown Grid */}
      {normalizedSegments.length > 0 && (
        <div className="mt-3.5 grid grid-cols-2 gap-x-2 gap-y-1 border-t border-black/[0.05] pt-3 dark:border-white/[0.06]">
          {segmentsWithWidth.map((seg) => {
            const isActive = activeKey === seg.key;
            const isDimmed = activeKey !== null && !isActive;

            return (
              <button
                key={seg.key}
                type="button"
                aria-pressed={pinnedKey === seg.key}
                onMouseEnter={() => setHoveredKey(seg.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(seg.key)}
                onBlur={() => setHoveredKey(null)}
                onClick={() => togglePin(seg.key)}
                className={cx(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-[12px] transition-[background-color,opacity] duration-150 [-webkit-tap-highlight-color:transparent]',
                  '[@media(hover:hover)]:hover:bg-black/[0.04] dark:[@media(hover:hover)]:hover:bg-white/[0.06]',
                  pinnedKey === seg.key && 'bg-black/[0.045] dark:bg-white/[0.07]',
                  isDimmed && 'opacity-45',
                  'outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                )}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate text-neutral-600 dark:text-neutral-300">
                    {seg.label}
                  </span>
                </span>
                <span className="shrink-0 font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                  {formatCompactTokens(seg.effectiveTokens)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContextMeter;
