'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/* -------------------------------------------------------------------------- */
/*  StackedAreaChart — multi-series stacked balance/metrics chart with        */
/*  timeframe tabs, filterable asset chips, scrubbable breakdown tooltip,     */
/*  and toggleable actor/milestone timeline pins.                             */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, tailwindcss.                    */
/* -------------------------------------------------------------------------- */

export interface StackedAreaSeries {
  /** Property key read from each point's `values` map. */
  key: string;
  /** Short ticker or series name displayed in pills and tooltips. */
  label: string;
  /** Accent dot & series color. */
  color: string;
  /** Optional light-mode area fill override (defaults to `color`). */
  areaColor?: string;
  /** Optional Tailwind fill class override for custom light/dark band colors. */
  areaClassName?: string;
  /** Fill opacity for the stacked polygon (0..1). Default: 1. */
  fillOpacity?: number;
}

export interface StackedAreaPoint {
  /** X-axis label / timestamp for this snapshot (e.g. "Mon", "Thu 14:00"). */
  label: string;
  /** Map of `series.key -> numeric value`. */
  values: Record<string, number>;
}

export interface StackedAreaEventPin {
  id: string;
  /** Normalized or index position along `points` (`0 .. points.length - 1`). */
  position: number;
  /** Actor, author, or event source name shown in tooltip on hover/focus. */
  actor: string;
  /** Short description shown inside the pin popover. */
  summary: string;
  /** Highlighted series keys associated with this event (controls dots/rings). */
  seriesKeys: string[];
  /** Axis dot/ring style per `seriesKeys` entry. */
  axisMarkers?: Array<{ seriesKey: string; hollow?: boolean; offsetPx?: number }>;
  /** Optional image URL for avatar badge; uses built-in monochrome SVG avatar otherwise. */
  avatarUrl?: string;
  /** Built-in monochrome character portrait preset (`0..4`). */
  avatarVariant?: number;
  /** Optional second overlapping portrait tucked behind the primary badge. */
  secondaryAvatarVariant?: number;
  /** Slight horizontal stacking offset for adjacent paired pins (`px`). */
  badgeOffsetPx?: number;
  /** Renders the colored indicators underneath the avatar badge. */
  badgesBelow?: Array<{ seriesKey: string; hollow?: boolean }>;
}

export interface StackedAreaRangeData {
  label: string;
  /** Period suffix shown next to delta percentage (e.g. "24h", "7d", "30d"). */
  comparisonLabel?: string;
  /** Optional delta override for resting state; scaled/computed dynamically on filter or scrub. */
  deltaPercent?: number;
  /** Snapshot points ordered from oldest to newest. */
  points: StackedAreaPoint[];
  /** Sparse indices where X-axis labels/ticks are rendered (defaults to every point or evenly spaced). */
  xTicks?: Array<{ index: number; label: string }>;
  /** Actor / trade / deploy milestone markers overlaid above & along the baseline. */
  events?: StackedAreaEventPin[];
}

export interface StackedAreaChartProps {
  /** Title label displayed at top-left. Default: "Balance". */
  title?: string;
  /** Stacked series definitions ordered from bottom layer to top layer. */
  series?: StackedAreaSeries[];
  /** Optional custom chip order (by series key) for the footer filter bar. */
  legendOrder?: string[];
  /** Datasets keyed by range tab label (e.g. `24h`, `7d`, `30d`). */
  ranges?: Record<string, StackedAreaRangeData>;
  /** Initial active range key. Default: "7d". */
  defaultRange?: string;
  /** Controlled active range key. */
  range?: string;
  /** Range tab change callback. */
  onRangeChange?: (range: string) => void;
  /** Use smooth cubic interpolation instead of crisp financial segments. Default: false. */
  smooth?: boolean;
  /** SVG plot height in pixels (excluding header and footer). Default: 224. */
  height?: number;
  /** Controlled visibility for event/following pins. */
  showFollowing?: boolean;
  /** Uncontrolled initial visibility for event/following pins. Default: true. */
  defaultShowFollowing?: boolean;
  /** Callback fired when toggling the `Show following` switch. */
  onShowFollowingChange?: (visible: boolean) => void;
  /** Switch caption text. Default: "Show following". */
  followingLabel?: string;
  /** Controlled list of hidden series keys. */
  hiddenSeries?: string[];
  /** Initial list of hidden series keys. Default: []. */
  defaultHiddenSeries?: string[];
  /** Callback fired when asset filter chips change. */
  onHiddenSeriesChange?: (keys: string[]) => void;
  /** Custom numeric formatter. Default: USD `$169,177.80` formatting. */
  formatValue?: (value: number) => string;
  /** Accessible summary label for the chart region. */
  ariaLabel?: string;
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const EMPTY_POINTS: StackedAreaPoint[] = [];
const EMPTY_EVENTS: StackedAreaEventPin[] = [];

const currencyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactCurrencyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export const DEFAULT_STACKED_SERIES: StackedAreaSeries[] = [
  { key: 'usdt', label: 'USDT', color: '#E84D1E' },
  { key: 'ada', label: 'ADA', color: '#50D2B8' },
  { key: 'matic', label: 'MATIC', color: '#3B9EFF', areaColor: '#7B93FA' },
  { key: 'eth', label: 'ETH', color: '#EEA03A' },
  { key: 'avax', label: 'AVAX', color: '#8B7CF6', areaClassName: 'fill-[#DEDBE8] dark:fill-[#242428]' },
];

const DEFAULT_LEGEND_ORDER = ['eth', 'avax', 'ada', 'matic', 'usdt'];

function buildPoint(
  label: string,
  usdt: number,
  ada: number,
  matic: number,
  eth: number,
  avax: number,
): StackedAreaPoint {
  return {
    label,
    values: { usdt, ada, matic, eth, avax },
  };
}

export const DEFAULT_STACKED_RANGES: Record<string, StackedAreaRangeData> = {
  '24h': {
    label: '24h',
    comparisonLabel: '24h',
    deltaPercent: -4.12,
    points: [
      buildPoint('00:00', 22100, 56200, 44900, 21800, 31400),
      buildPoint('03:00', 24800, 54100, 42200, 22400, 31900),
      buildPoint('06:00', 26200, 58600, 45800, 24100, 32600),
      buildPoint('09:00', 23900, 51800, 41200, 20900, 29400),
      buildPoint('12:00', 21400, 49600, 39400, 19800, 28100),
      buildPoint('15:00', 23200, 53400, 43900, 21400, 29800),
      buildPoint('18:00', 21800, 51200, 41800, 20500, 28900),
      buildPoint('21:00', 19600, 49400, 43100, 19800, 27400),
      buildPoint('Now', 19400, 55900, 52100, 18977.8, 22800),
    ],
    xTicks: [
      { index: 0, label: '00:00' },
      { index: 2, label: '06:00' },
      { index: 4, label: '12:00' },
      { index: 6, label: '18:00' },
      { index: 8, label: 'Now' },
    ],
    events: [
      {
        id: '24h-1',
        position: 2.3,
        actor: '@mira.eth',
        summary: 'Trimmed ETH & moved into ADA',
        seriesKeys: ['eth', 'ada'],
        avatarVariant: 1,
        badgesBelow: [
          { seriesKey: 'eth' },
          { seriesKey: 'ada', hollow: true },
        ],
        axisMarkers: [{ seriesKey: 'ada', hollow: false }],
      },
      {
        id: '24h-2',
        position: 5.8,
        actor: '@kaito',
        summary: 'Rotated USDT into MATIC staking',
        seriesKeys: ['usdt', 'matic'],
        avatarVariant: 4,
        badgesBelow: [
          { seriesKey: 'avax' },
          { seriesKey: 'matic', hollow: true },
        ],
        axisMarkers: [{ seriesKey: 'matic', hollow: true }],
      },
    ],
  },
  '7d': {
    label: '7d',
    comparisonLabel: '24h',
    deltaPercent: -18.28,
    points: [
      buildPoint('Mon 00:00', 1800, 2800, 8200, 21400, 2600),
      buildPoint('Mon 08:00', 1600, 2500, 7400, 17800, 2400),
      buildPoint('Mon 16:00', 7600, 22400, 16200, 8800, 3200),
      buildPoint('Tue 00:00', 7200, 19800, 13400, 7600, 3100),
      buildPoint('Tue 08:00', 6400, 15200, 12800, 7200, 3100),
      buildPoint('Tue 16:00', 8400, 26800, 16400, 9600, 4200),
      buildPoint('Wed 00:00', 5800, 12600, 10800, 8200, 3400),
      buildPoint('Wed 06:00', 6900, 22400, 13600, 8800, 4100),
      buildPoint('Wed 12:00', 22800, 42400, 21800, 14600, 6200),
      buildPoint('Wed 18:00', 25800, 46400, 22600, 16200, 6800),
      buildPoint('Thu 00:00', 36800, 78200, 56200, 26400, 18400),
      buildPoint('Thu 08:00', 52400, 98400, 61800, 31200, 26800),
      buildPoint('Thu 14:00', 64200, 108600, 78200, 39600, 29400),
      buildPoint('Thu 20:00', 65400, 104200, 72400, 42400, 27200),
      buildPoint('Fri 02:00', 63200, 101800, 74200, 43800, 27800),
      buildPoint('Fri 08:00', 58200, 96200, 62400, 36800, 23400),
      buildPoint('Fri 12:00', 34800, 76400, 49200, 22800, 16200),
      buildPoint('Fri 16:00', 31800, 72600, 45600, 21400, 14800),
      buildPoint('Fri 20:00', 18400, 66800, 41800, 17800, 13400),
      buildPoint('Sat 04:00', 16200, 63400, 41200, 16800, 12800),
      buildPoint('Sat 12:00', 22800, 71200, 43200, 19800, 14200),
      buildPoint('Sat 18:00', 20200, 72400, 44600, 20200, 14400),
      buildPoint('Sun 00:00', 33200, 76400, 49800, 22400, 16800),
      buildPoint('Sun 08:00', 26800, 71200, 48600, 20400, 14600),
      buildPoint('Sun 16:00', 19400, 55900, 52100, 18977.8, 22800),
    ],
    xTicks: [
      { index: 0, label: 'Mon' },
      { index: 4, label: 'Tue' },
      { index: 8, label: 'Wed' },
      { index: 12, label: 'Thu' },
      { index: 16, label: 'Fri' },
      { index: 20, label: 'Sat' },
      { index: 24, label: 'Sun' },
    ],
    events: [
      {
        id: '7d-1',
        position: 3.3,
        actor: '@alex.sol',
        summary: 'Accumulated ETH dip alongside @devon',
        seriesKeys: ['eth', 'ada'],
        avatarVariant: 0,
        secondaryAvatarVariant: 2,
        badgesBelow: [
          { seriesKey: 'eth' },
          { seriesKey: 'ada', hollow: true },
        ],
        axisMarkers: [{ seriesKey: 'eth', hollow: true, offsetPx: 26 }],
      },
      {
        id: '7d-2',
        position: 7.4,
        actor: '@node_runner',
        summary: 'Added ETH position on breakout',
        seriesKeys: ['eth'],
        avatarVariant: 1,
        badgesBelow: [{ seriesKey: 'eth' }],
      },
      {
        id: '7d-3',
        position: 8.7,
        actor: '@soren',
        summary: 'Deployed stablecoin reserves',
        seriesKeys: ['usdt'],
        avatarVariant: 2,
        badgesBelow: [{ seriesKey: 'usdt', hollow: true }],
      },
      {
        id: '7d-4',
        position: 11.3,
        actor: '@hana.zk',
        summary: 'Scaled into ADA & ETH momentum',
        seriesKeys: ['eth', 'ada', 'matic'],
        avatarVariant: 3,
        badgesBelow: [
          { seriesKey: 'eth' },
          { seriesKey: 'ada', hollow: true },
        ],
        axisMarkers: [
          { seriesKey: 'eth', hollow: false, offsetPx: -6 },
          { seriesKey: 'matic', hollow: true, offsetPx: 2 },
          { seriesKey: 'matic', hollow: true, offsetPx: 10 },
          { seriesKey: 'matic', hollow: false, offsetPx: 28 },
        ],
      },
      {
        id: '7d-5',
        position: 14.5,
        actor: '@vault_alpha',
        summary: 'Rebalanced AVAX + ADA yield',
        seriesKeys: ['avax', 'ada', 'eth'],
        avatarVariant: 4,
        badgesBelow: [
          { seriesKey: 'avax' },
          { seriesKey: 'ada', hollow: true },
          { seriesKey: 'eth', hollow: true },
        ],
        axisMarkers: [
          { seriesKey: 'ada', hollow: false, offsetPx: 20 },
          { seriesKey: 'ada', hollow: false, offsetPx: 32 },
        ],
      },
    ],
  },
  '30d': {
    label: '30d',
    comparisonLabel: '30d',
    deltaPercent: 34.8,
    points: [
      buildPoint('Nov 18', 11400, 29400, 22400, 14600, 11800),
      buildPoint('Nov 22', 13200, 34200, 26100, 16400, 13600),
      buildPoint('Nov 26', 18600, 39800, 29400, 18900, 15200),
      buildPoint('Nov 30', 16400, 36200, 28100, 17400, 14100),
      buildPoint('Dec 04', 24800, 48200, 38400, 22600, 17800),
      buildPoint('Dec 08', 31200, 61400, 46800, 26200, 19800),
      buildPoint('Dec 12', 26400, 62800, 49400, 24100, 21200),
      buildPoint('Dec 16', 19400, 55900, 52100, 18977.8, 22800),
    ],
    xTicks: [
      { index: 0, label: 'Nov 18' },
      { index: 2, label: 'Nov 26' },
      { index: 4, label: 'Dec 04' },
      { index: 6, label: 'Dec 12' },
      { index: 7, label: 'Dec 16' },
    ],
    events: [
      {
        id: '30d-1',
        position: 2.2,
        actor: '@alex.sol',
        summary: 'Opened weekly ETH ladder',
        seriesKeys: ['eth'],
        avatarVariant: 0,
        badgesBelow: [{ seriesKey: 'eth' }],
        axisMarkers: [{ seriesKey: 'eth', hollow: false }],
      },
      {
        id: '30d-2',
        position: 4.9,
        actor: '@hana.zk',
        summary: 'Increased ADA + MATIC allocation',
        seriesKeys: ['ada', 'matic'],
        avatarVariant: 3,
        badgesBelow: [
          { seriesKey: 'ada' },
          { seriesKey: 'matic', hollow: true },
        ],
        axisMarkers: [{ seriesKey: 'ada', hollow: false }],
      },
    ],
  },
};

function MonochromeAvatar({ variant = 0 }: { variant?: number }) {
  const v = ((variant % 5) + 5) % 5;
  switch (v) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="24" fill="#323338" />
          <circle cx="12" cy="11" r="6" fill="#D4D4D8" />
          <rect x="6" y="4" width="12" height="5" rx="2" fill="#18181B" />
          <rect x="8.5" y="10" width="2.2" height="2.2" rx="0.5" fill="#18181B" />
          <rect x="13.3" y="10" width="2.2" height="2.2" rx="0.5" fill="#18181B" />
          <path d="M9.5 14.5h5" stroke="#18181B" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M5 24c1-4 4-5.5 7-5.5s6 1.5 7 5.5" fill="#52525B" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="24" fill="#27272B" />
          <rect x="6" y="5" width="12" height="12" rx="4" fill="#E4E4E7" />
          <circle cx="9.8" cy="10.8" r="1.4" fill="#18181B" />
          <circle cx="14.2" cy="10.8" r="1.4" fill="#18181B" />
          <rect x="9.5" y="13.8" width="5" height="1.4" rx="0.7" fill="#18181B" />
          <path d="M4.5 24c1.2-3.5 4.2-5 7.5-5s6.3 1.5 7.5 5" fill="#71717A" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="24" fill="#3F3F46" />
          <path d="M6 12a6 6 0 0 1 12 0v5H6z" fill="#18181B" />
          <circle cx="12" cy="12" r="4.8" fill="#E4E4E7" />
          <rect x="8.8" y="11" width="2.4" height="1.6" rx="0.4" fill="#18181B" />
          <rect x="12.8" y="11" width="2.4" height="1.6" rx="0.4" fill="#18181B" />
          <path d="M5 24c1-3.6 3.8-5 7-5s6 1.4 7 5" fill="#27272A" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="24" fill="#46464D" />
          <circle cx="12" cy="12" r="6.2" fill="#F4F4F5" />
          <path d="M7.5 9c1.5-2.5 7.5-2.5 9 0" fill="#27272A" />
          <rect x="9" y="10.2" width="2" height="1.8" rx="0.9" fill="#18181B" />
          <rect x="13" y="10.2" width="2" height="1.8" rx="0.9" fill="#18181B" />
          <path d="M9.5 14a3.2 3.2 0 0 0 5 0" stroke="#18181B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M5 24c1-3.5 3.6-4.8 7-4.8s6 1.3 7 4.8" fill="#A1A1AA" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <rect width="24" height="24" fill="#2E2E33" />
          <circle cx="12" cy="11.5" r="5.8" fill="#D4D4D8" />
          <path d="M6.5 9.5c2-3.5 9-3.5 11 0v1.5h-11z" fill="#18181B" />
          <rect x="8" y="10.2" width="3.5" height="2.2" rx="0.5" fill="#18181B" />
          <rect x="12.5" y="10.2" width="3.5" height="2.2" rx="0.5" fill="#18181B" />
          <rect x="11" y="10.8" width="2" height="0.8" fill="#18181B" />
          <path d="M4.5 24c1.2-3.8 4-5.2 7.5-5.2s6.3 1.4 7.5 5.2" fill="#52525B" />
        </svg>
      );
  }
}

function buildLinearBandPath(top: Array<[number, number]>, bottom: Array<[number, number]>): string {
  if (top.length === 0) return '';
  const fwd = top.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  const bwd = [...bottom].reverse().map(([x, y]) => `L${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  return `${fwd} ${bwd} Z`;
}

function catmullRomSegment(p: Array<[number, number]>): string {
  if (p.length === 0) return '';
  if (p.length === 1) return `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`;
  let d = `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`;
  for (let i = 0; i < p.length - 1; i += 1) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

function buildSmoothBandPath(top: Array<[number, number]>, bottom: Array<[number, number]>): string {
  if (top.length === 0) return '';
  const fwd = catmullRomSegment(top);
  const revBottom = [...bottom].reverse();
  const bwd = catmullRomSegment(revBottom).replace(/^M/, 'L');
  return `${fwd} ${bwd} Z`;
}

function splitCurrencyPrefix(formatted: string): { symbol: string | null; rest: string } {
  const match = formatted.match(/^([+-]?[$€£¥])(.*)$/);
  if (!match) return { symbol: null, rest: formatted };
  return { symbol: match[1], rest: match[2] };
}

export const StackedAreaChart: React.FC<StackedAreaChartProps> = ({
  title = 'Balance',
  series = DEFAULT_STACKED_SERIES,
  legendOrder,
  ranges = DEFAULT_STACKED_RANGES,
  defaultRange = '7d',
  range: controlledRange,
  onRangeChange,
  smooth = false,
  height = 224,
  showFollowing: controlledShowFollowing,
  defaultShowFollowing = true,
  onShowFollowingChange,
  followingLabel = 'Show following',
  hiddenSeries: controlledHiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  formatValue,
  ariaLabel,
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();

  const rangeKeys = useMemo(() => Object.keys(ranges), [ranges]);
  const [internalRange, setInternalRange] = useState(() =>
    rangeKeys.includes(defaultRange) ? defaultRange : (rangeKeys[0] ?? '7d'),
  );
  const activeRangeKey =
    controlledRange && rangeKeys.includes(controlledRange) ? controlledRange : internalRange;

  useEffect(() => {
    if (!controlledRange && rangeKeys.length > 0 && !rangeKeys.includes(internalRange)) {
      setInternalRange(rangeKeys.includes(defaultRange) ? defaultRange : rangeKeys[0]);
    }
  }, [controlledRange, defaultRange, internalRange, rangeKeys]);

  const [internalShowFollowing, setInternalShowFollowing] = useState(defaultShowFollowing);
  const isFollowingVisible =
    controlledShowFollowing !== undefined ? controlledShowFollowing : internalShowFollowing;

  const [internalHidden, setInternalHidden] = useState<string[]>(defaultHiddenSeries);
  const hiddenKeys = controlledHiddenSeries ?? internalHidden;
  const hiddenSet = useMemo(() => new Set(hiddenKeys), [hiddenKeys]);

  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(580);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.round(el.clientWidth);
      if (next > 0) setWidth(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const currentRangeData = ranges[activeRangeKey] ?? ranges[rangeKeys[0]];
  const points = currentRangeData?.points ?? EMPTY_POINTS;
  const events = currentRangeData?.events ?? EMPTY_EVENTS;
  const seriesByKey = useMemo(() => {
    const map = new Map<string, StackedAreaSeries>();
    for (const item of series) map.set(item.key, item);
    return map;
  }, [series]);

  const activeSeries = useMemo(
    () => series.filter((s) => !hiddenSet.has(s.key)),
    [hiddenSet, series],
  );

  const orderedLegend = useMemo(() => {
    const keys =
      legendOrder ??
      (series === DEFAULT_STACKED_SERIES ? DEFAULT_LEGEND_ORDER : series.map((s) => s.key));
    const list: StackedAreaSeries[] = [];
    for (const k of keys) {
      const found = seriesByKey.get(k);
      if (found) list.push(found);
    }
    for (const s of series) {
      if (!list.some((item) => item.key === s.key)) list.push(s);
    }
    return list;
  }, [legendOrder, series, seriesByKey]);

  const pointTotals = useMemo(
    () =>
      points.map((pt) =>
        activeSeries.reduce((sum, s) => sum + Math.max(0, pt.values[s.key] ?? 0), 0),
      ),
    [activeSeries, points],
  );

  const restingTotal = pointTotals[pointTotals.length - 1] ?? 0;
  const firstTotal = pointTotals[0] ?? 0;

  const activeIndex = hoverIdx !== null ? clamp(hoverIdx, 0, Math.max(0, points.length - 1)) : points.length - 1;
  const shownPoint = points[activeIndex];
  const shownTotal = pointTotals[activeIndex] ?? restingTotal;

  const formattedHeadline = formatValue ? formatValue(shownTotal) : currencyFmt.format(shownTotal);
  const { symbol: currencySymbol, rest: numericRest } = splitCurrencyPrefix(formattedHeadline);

  const deltaPercent = useMemo(() => {
    if (hoverIdx !== null) {
      return firstTotal > 0 ? ((shownTotal - firstTotal) / firstTotal) * 100 : 0;
    }
    if (typeof currentRangeData?.deltaPercent === 'number' && hiddenKeys.length === 0) {
      return currentRangeData.deltaPercent;
    }
    return firstTotal > 0 ? ((restingTotal - firstTotal) / firstTotal) * 100 : 0;
  }, [currentRangeData?.deltaPercent, firstTotal, hiddenKeys.length, hoverIdx, restingTotal, shownTotal]);

  const comparisonSubLabel =
    hoverIdx !== null && shownPoint
      ? shownPoint.label
      : currentRangeData?.comparisonLabel ?? activeRangeKey;

  const handleRangeSelect = (nextKey: string) => {
    setHoverIdx(null);
    setActiveEventId(null);
    if (controlledRange === undefined) setInternalRange(nextKey);
    onRangeChange?.(nextKey);
  };

  const handleToggleSeries = (key: string) => {
    const next = hiddenSet.has(key)
      ? hiddenKeys.filter((item) => item !== key)
      : [...hiddenKeys, key];
    if (controlledHiddenSeries === undefined) setInternalHidden(next);
    onHiddenSeriesChange?.(next);
  };

  const handleToggleFollowing = () => {
    const next = !isFollowingVisible;
    setActiveEventId(null);
    if (controlledShowFollowing === undefined) setInternalShowFollowing(next);
    onShowFollowingChange?.(next);
  };

  // Layout geometry inside the SVG viewport
  const padL = 10;
  const padR = 10;
  const pinBandTop = isFollowingVisible && events.length > 0 ? 46 : 10;
  const padB = 34;
  const plotW = Math.max(80, width - padL - padR);
  const baselineY = height - padB;
  const areaBottomY = baselineY - 12;

  const xForIndex = useCallback(
    (index: number) => {
      if (points.length <= 1) return padL + plotW / 2;
      return padL + (index / (points.length - 1)) * plotW;
    },
    [padL, plotW, points.length],
  );

  const maxStackTotal = useMemo(() => {
    const peak = Math.max(...pointTotals, 1);
    return peak * 1.14;
  }, [pointTotals]);

  const stackedPaths = useMemo(() => {
    if (points.length === 0 || activeSeries.length === 0) return [];
    const cumulative = new Array<number>(points.length).fill(0);
    const drawableH = Math.max(24, areaBottomY - pinBandTop);

    return activeSeries.map((s) => {
      const bottomCoords: Array<[number, number]> = [];
      const topCoords: Array<[number, number]> = [];

      for (let i = 0; i < points.length; i += 1) {
        const x = xForIndex(i);
        const val = Math.max(0, points[i].values[s.key] ?? 0);
        const y0 = areaBottomY - (cumulative[i] / maxStackTotal) * drawableH;
        const nextSum = cumulative[i] + val;
        const y1 = areaBottomY - (nextSum / maxStackTotal) * drawableH;
        cumulative[i] = nextSum;
        bottomCoords.push([x, y0]);
        topCoords.push([x, y1]);
      }

      const d = smooth
        ? buildSmoothBandPath(topCoords, bottomCoords)
        : buildLinearBandPath(topCoords, bottomCoords);

      return {
        series: s,
        d,
        topCoords,
      };
    });
  }, [activeSeries, areaBottomY, maxStackTotal, pinBandTop, points, smooth, xForIndex]);

  const resolvedTicks = useMemo(() => {
    if (points.length === 0) return [];
    if (currentRangeData?.xTicks && currentRangeData.xTicks.length > 0) {
      return currentRangeData.xTicks.map((t) => ({
        index: clamp(t.index, 0, points.length - 1),
        label: t.label,
      }));
    }
    const desired = width < 380 ? 4 : 7;
    const count = Math.min(desired, points.length);
    const out: Array<{ index: number; label: string }> = [];
    for (let i = 0; i < count; i += 1) {
      const idx = Math.round((i / Math.max(1, count - 1)) * (points.length - 1));
      out.push({ index: idx, label: points[idx].label });
    }
    return out;
  }, [currentRangeData?.xTicks, points, width]);

  const scrubFromClientX = useCallback(
    (clientX: number) => {
      const el = stageRef.current;
      if (!el || points.length === 0) return;
      const rect = el.getBoundingClientRect();
      const relX = clientX - rect.left - padL;
      const frac = clamp(relX / Math.max(1, plotW), 0, 1);
      setHoverIdx(Math.round(frac * (points.length - 1)));
    },
    [padL, plotW, points.length],
  );

  const hoverX = hoverIdx !== null ? xForIndex(activeIndex) : null;
  const activeEvent = events.find((ev) => ev.id === activeEventId) ?? null;

  return (
    <div
      className={cx(
        'w-full select-none font-sans rounded-2xl p-5 sm:p-6 ring-1 transition-colors duration-200',
        'bg-white text-neutral-900 ring-black/[0.08]',
        'dark:bg-[#111113] dark:text-neutral-100 dark:ring-white/[0.08]',
        className,
      )}
      style={{
        boxShadow: '0 1px 2px rgba(0,0,0,0.05), 0 18px 40px -28px rgba(0,0,0,0.28)',
      }}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-normal text-neutral-500 dark:text-neutral-400">
            {title}
          </p>
          <p className="mt-1 text-2xl sm:text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-neutral-950 dark:text-white">
            {currencySymbol && (
              <span className="font-medium text-neutral-400 dark:text-neutral-500">
                {currencySymbol}
              </span>
            )}
            {numericRest}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs tabular-nums">
            <span
              className={cx(
                'font-medium',
                deltaPercent >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-[#DC4E41] dark:text-[#DF5A4D]',
              )}
            >
              {deltaPercent > 0 ? '+' : ''}
              {deltaPercent.toFixed(2)}%
            </span>
            <span className="text-neutral-400 dark:text-neutral-600">·</span>
            <span className="text-neutral-500 dark:text-neutral-500">{comparisonSubLabel}</span>
          </p>
        </div>

        {/* Range Switcher */}
        {rangeKeys.length > 0 && (
          <div
            role="tablist"
            aria-label={`${title} timeframe`}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-lg p-0.5"
          >
            {rangeKeys.map((key) => {
              const selected = key === activeRangeKey;
              return (
                <button
                  key={`${uid}-${key}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => handleRangeSelect(key)}
                  className={cx(
                    'relative cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                    selected
                      ? 'text-neutral-950 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-500 dark:hover:text-neutral-200',
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`${uid}-range-pill`}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 30, mass: 0.5 }
                      }
                      className="absolute inset-0 -z-0 rounded-md bg-neutral-100 ring-1 ring-black/[0.06] dark:bg-white/[0.08] dark:ring-white/[0.08]"
                    />
                  )}
                  <span className="relative z-10">{key}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Chart Canvas Stage */}
      <div ref={stageRef} className="relative mt-2 w-full" style={{ height }}>
        {width > 0 && (
          <>
            <svg
              width={width}
              height={height}
              role="img"
              tabIndex={0}
              aria-label={
                ariaLabel ??
                `${title} ${activeRangeKey} stacked area chart: current total ${formattedHeadline}. Use Left and Right arrow keys to inspect points.`
              }
              onPointerDown={(e) => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                e.preventDefault();
                scrubFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse' && e.buttons === 0) return;
                scrubFromClientX(e.clientX);
              }}
              onPointerLeave={() => setHoverIdx(null)}
              onKeyDown={(e) => {
                if (points.length === 0) return;
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  const delta = e.key === 'ArrowRight' ? 1 : -1;
                  setHoverIdx((prev) => clamp((prev ?? points.length - 1) + delta, 0, points.length - 1));
                } else if (e.key === 'Escape') {
                  setHoverIdx(null);
                  setActiveEventId(null);
                }
              }}
              onBlur={() => setHoverIdx(null)}
              className="block w-full cursor-crosshair select-none outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 rounded-lg [-webkit-tap-highlight-color:transparent]"
              style={{ touchAction: 'pan-y' }}
            >
              {/* Following vertical hairlines (drawn behind area polygons cleanly or through to baseline) */}
              {isFollowingVisible &&
                events.map((ev) => {
                  const evX = xForIndex(clamp(ev.position, 0, Math.max(0, points.length - 1)));
                  const isHighlighted = activeEventId === ev.id;
                  return (
                    <line
                      key={`${ev.id}-line`}
                      x1={evX}
                      x2={evX}
                      y1={36}
                      y2={baselineY}
                      stroke="currentColor"
                      strokeWidth={isHighlighted ? 1.25 : 1}
                      className={cx(
                        'transition-opacity duration-200',
                        isHighlighted
                          ? 'text-neutral-400 dark:text-white/35'
                          : 'text-neutral-200 dark:text-white/[0.08]',
                      )}
                    />
                  );
                })}

              {/* Stacked Area Bands */}
              {stackedPaths.map(({ series: s, d }) => (
                <path
                  key={s.key}
                  d={d}
                  shapeRendering="geometricPrecision"
                  fill={s.areaClassName ? undefined : (s.areaColor ?? s.color)}
                  fillOpacity={s.fillOpacity ?? 1}
                  className={cx('transition-opacity duration-200', s.areaClassName)}
                />
              ))}

              {/* Active Scrub Crosshair */}
              {hoverX !== null && (
                <line
                  x1={hoverX}
                  x2={hoverX}
                  y1={pinBandTop}
                  y2={baselineY}
                  stroke="currentColor"
                  strokeWidth={1}
                  strokeDasharray="2 3"
                  className="pointer-events-none text-neutral-400 dark:text-white/40"
                />
              )}

              {/* Bottom Baseline & Tick Marks */}
              <g className="text-neutral-200 dark:text-white/[0.12]">
                <line
                  x1={padL}
                  x2={padL + plotW}
                  y1={baselineY}
                  y2={baselineY}
                  stroke="currentColor"
                  strokeWidth={1}
                />
                {resolvedTicks.map((tick, idx) => {
                  const tx = xForIndex(tick.index);
                  const isEdge = idx === 0 || idx === resolvedTicks.length - 1;
                  return (
                    <g key={`${tick.index}-${tick.label}`}>
                      <line
                        x1={tx}
                        x2={tx}
                        y1={baselineY - (isEdge ? 3.5 : 2)}
                        y2={baselineY + (isEdge ? 3.5 : 2)}
                        stroke="currentColor"
                        strokeWidth={1}
                      />
                      <text
                        x={tx}
                        y={baselineY + 18}
                        textAnchor={
                          idx === 0
                            ? 'start'
                            : idx === resolvedTicks.length - 1
                              ? 'end'
                              : 'middle'
                        }
                        className="fill-neutral-400 dark:fill-neutral-500 text-[11px] tabular-nums"
                      >
                        {tick.label}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Baseline Colored Event Dots / Rings */}
              {isFollowingVisible &&
                events.flatMap((ev) => {
                  const baseEvX = xForIndex(clamp(ev.position, 0, Math.max(0, points.length - 1)));
                  const markers = ev.axisMarkers ?? [];
                  return markers.map((marker, idx) => {
                    const s = seriesByKey.get(marker.seriesKey);
                    if (!s || hiddenSet.has(s.key)) return null;
                    const cxPos = clamp(baseEvX + (marker.offsetPx ?? 0), padL + 4, padL + plotW - 4);
                    return (
                      <circle
                        key={`${ev.id}-axis-${idx}`}
                        cx={cxPos}
                        cy={baselineY}
                        r={marker.hollow ? 3 : 3.5}
                        fill={marker.hollow ? 'currentColor' : s.color}
                        stroke={marker.hollow ? s.color : undefined}
                        strokeWidth={marker.hollow ? 1.5 : 0}
                        className={cx(
                          marker.hollow && 'text-white dark:text-[#111113]',
                        )}
                      />
                    );
                  });
                })}
            </svg>

            {/* Floating Following Avatar Badges & Mini Dots */}
            <AnimatePresence>
              {isFollowingVisible &&
                events.map((ev) => {
                  const evX = xForIndex(clamp(ev.position, 0, Math.max(0, points.length - 1)));
                  const badges = ev.badgesBelow ?? [];
                  const isOpen = activeEventId === ev.id;
                  return (
                    <motion.div
                      key={ev.id}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="absolute top-0 flex flex-col items-center"
                      style={{ left: clamp(evX + (ev.badgeOffsetPx ?? 0), 16, width - 16), transform: 'translateX(-50%)' }}
                    >
                      <div className="relative flex items-center">
                        {ev.secondaryAvatarVariant !== undefined && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -left-3 h-6 w-6 overflow-hidden rounded-[6px] opacity-60 ring-1 ring-black/15 dark:ring-white/15"
                          >
                            <MonochromeAvatar variant={ev.secondaryAvatarVariant} />
                          </span>
                        )}
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                          }}
                          onMouseEnter={() => setActiveEventId(ev.id)}
                          onMouseLeave={() => setActiveEventId((prev) => (prev === ev.id ? null : prev))}
                          onFocus={() => setActiveEventId(ev.id)}
                          onBlur={() => setActiveEventId((prev) => (prev === ev.id ? null : prev))}
                          onClick={() => setActiveEventId((prev) => (prev === ev.id ? null : ev.id))}
                          aria-label={`${ev.actor}: ${ev.summary}`}
                          className={cx(
                            'relative z-10 h-6 w-6 cursor-pointer overflow-hidden rounded-[6px] ring-1 transition-transform duration-150 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-white/60',
                            isOpen
                              ? 'scale-110 ring-black/30 dark:ring-white/40'
                              : 'ring-black/15 hover:scale-105 dark:ring-white/15',
                          )}
                        >
                          {ev.avatarUrl ? (
                            <img
                              src={ev.avatarUrl}
                              alt={ev.actor}
                              className="h-full w-full object-cover grayscale"
                            />
                          ) : (
                            <MonochromeAvatar variant={ev.avatarVariant} />
                          )}
                        </button>
                      </div>

                      {/* Mini asset dot/ring stack directly below avatar */}
                      {badges.length > 0 && (
                        <div className="pointer-events-none mt-1 flex flex-col items-center gap-[3px]">
                          {badges.map((badge, bIdx) => {
                            const s = seriesByKey.get(badge.seriesKey);
                            if (!s) return null;
                            return (
                              <span
                                key={`${ev.id}-badge-${bIdx}`}
                                className="block h-[5px] w-[5px] rounded-full"
                                style={
                                  badge.hollow
                                    ? { border: `1.4px solid ${s.color}` }
                                    : { backgroundColor: s.color }
                                }
                              />
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
            </AnimatePresence>

            {/* Pin Inspection Popover */}
            <AnimatePresence>
              {isFollowingVisible && activeEvent && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="pointer-events-none absolute top-8 z-20 w-48 rounded-xl border border-neutral-200 bg-white/95 px-2.5 py-2 text-xs shadow-sm backdrop-blur-sm dark:border-white/[0.1] dark:bg-[#18181B]/95"
                  style={{
                    left: clamp(
                      xForIndex(clamp(activeEvent.position, 0, Math.max(0, points.length - 1))) - 96,
                      8,
                      Math.max(8, width - 200),
                    ),
                  }}
                >
                  <p className="font-medium text-neutral-900 dark:text-neutral-100">
                    {activeEvent.actor}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-neutral-500 dark:text-neutral-400">
                    {activeEvent.summary}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Interactive Scrub Breakdown Tooltip */}
            <AnimatePresence>
              {hoverIdx !== null && hoverX !== null && shownPoint && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="pointer-events-none absolute top-10 z-20 w-44 rounded-xl border border-neutral-200 bg-white/95 p-2.5 text-xs shadow-sm backdrop-blur-sm dark:border-white/[0.1] dark:bg-[#18181B]/95"
                  style={{
                    left: hoverX > width - 196 ? Math.max(8, hoverX - 188) : hoverX + 12,
                  }}
                >
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-1.5 dark:border-white/[0.08]">
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {shownPoint.label}
                    </span>
                    <span className="font-medium tabular-nums text-neutral-950 dark:text-white">
                      {compactCurrencyFmt.format(shownTotal)}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {orderedLegend.map((item) => {
                      if (hiddenSet.has(item.key)) return null;
                      const val = shownPoint.values[item.key] ?? 0;
                      return (
                        <div key={item.key} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.label}
                          </span>
                          <span className="tabular-nums text-neutral-900 dark:text-neutral-100">
                            {compactCurrencyFmt.format(val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Footer Row: Asset Filter Pills + Show Following Switch */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter series">
          {orderedLegend.map((item) => {
            const isHidden = hiddenSet.has(item.key);
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={!isHidden}
                onClick={() => handleToggleSeries(item.key)}
                className={cx(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium tracking-tight transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                  isHidden
                    ? 'border-neutral-200/70 bg-transparent text-neutral-400 hover:border-neutral-300 hover:text-neutral-600 dark:border-white/[0.06] dark:text-neutral-600 dark:hover:border-white/[0.14] dark:hover:text-neutral-400'
                    : 'border-neutral-200 bg-neutral-100/80 text-neutral-800 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-neutral-200 dark:hover:border-white/[0.16]',
                )}
              >
                <span
                  className={cx('h-[6px] w-[6px] rounded-full transition-opacity', isHidden && 'opacity-35')}
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
                {isHidden ? (
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 opacity-70" aria-hidden="true">
                    <path
                      d="M6 2.5v7M2.5 6h7"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 opacity-45" aria-hidden="true">
                    <path
                      d="M3.25 3.25l5.5 5.5M8.75 3.25l-5.5 5.5"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>

        {/* Show following switch */}
        <div className="inline-flex shrink-0 items-center gap-2.5 self-start sm:self-auto">
          <label
            htmlFor={`${uid}-following-switch`}
            className="cursor-pointer text-xs font-normal text-neutral-500 dark:text-neutral-400"
          >
            {followingLabel}
          </label>
          <button
            id={`${uid}-following-switch`}
            type="button"
            role="switch"
            aria-checked={isFollowingVisible}
            onClick={handleToggleFollowing}
            className={cx(
              'relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-200 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
              isFollowingVisible
                ? 'bg-neutral-900 dark:bg-white'
                : 'bg-neutral-200 dark:bg-white/[0.16]',
            )}
          >
            <motion.span
              initial={false}
              animate={{ x: isFollowingVisible ? 14 : 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 420, damping: 30, mass: 0.5 }
              }
              className={cx(
                'block h-[14px] w-[14px] rounded-full shadow-xs',
                isFollowingVisible
                  ? 'bg-white dark:bg-[#111113]'
                  : 'bg-white dark:bg-neutral-300',
              )}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StackedAreaChart;
