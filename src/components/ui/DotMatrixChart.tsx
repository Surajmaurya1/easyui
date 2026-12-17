'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

/* -------------------------------------------------------------------------- */
/*  DotMatrixChart — halftone dot-matrix decay & time-series chart.           */
/*  Supports metabolic impulse/decay `events` (like the default bedtime       */
/*  half-life graph) AND multi-range time-series `data` (like Revenue /       */
/*  analytics charts), with full light + dark contrast and pointer/keyboard   */
/*  scrubbing.                                                                */
/*                                                                            */
/*  One file · deps: react 19, tailwindcss.                                   */
/* -------------------------------------------------------------------------- */

export interface DotMatrixEvent {
  /** Event onset position on the timeline (hours, or X value when using `x`). */
  hour?: number;
  /** Generic X onset alias for `hour`. */
  x?: number;
  /** Impulse magnitude added to the curve. */
  amount: number;
  /** Optional display label shown while scrubbing near this impulse. */
  label?: string;
  /** Optional accent color (e.g. "#2563EB"). Omit for theme ink. */
  color?: string;
  /** Optional per-event decay half-life override. */
  halfLife?: number;
}

export interface DotMatrixPoint {
  /** Numeric X position (optional when `date` is provided). */
  x?: number;
  /** UTC timestamp in ms (compatible with InteractiveAreaChart datasets). */
  date?: number;
  value: number;
  color?: string;
  label?: string;
}

export type DotMatrixData = DotMatrixPoint[] | Record<string, DotMatrixPoint[]>;

export interface DotMatrixChartProps {
  /** Impulse events producing absorption spikes + exponential decay. */
  events?: DotMatrixEvent[];
  /** Time-series array or keyed ranges (e.g. `{ "7D": [...], "30D": [...] }`). */
  data?: DotMatrixData;
  /** Active range key when `data` is a keyed dictionary. */
  defaultRange?: string;
  /** Optional header title (automatically shown when multi-range `data` or `title` is set). */
  title?: string;
  /** Half-life of decay in timeline units (hours by default). Default: 5.3. */
  halfLife?: number;
  /** Rising absorption duration in timeline units. Default: 0.85. */
  riseDuration?: number;
  /** Optional `[min, max]` X-axis bounds; overrides `startHour` / `endHour`. */
  domain?: [number, number];
  /** Timeline start hour. Default: 5.5. */
  startHour?: number;
  /** Timeline end hour. Default: 32 (08:00 next day). */
  endHour?: number;
  /** Y-axis ceiling. Defaults to 185 for events, or auto-scaled above `data` max. */
  maxValue?: number;
  /** Horizontal dashed threshold value (pass `null` to hide). Default: 50 in events mode. */
  threshold?: number | null;
  /** Custom label beside the dashed threshold line. */
  thresholdLabel?: string;
  /** Resting vertical marker position on the X axis. Default: 23 (23:00) in events mode. */
  markerHour?: number;
  /** Label shown above the resting marker. Default: "BED 23:00". */
  markerLabel?: string;
  /** Unit suffix shown after the numeric readout. Default: "MG STILL IN YOU". */
  unit?: string;
  /** Accent color for data series or highlight surge. */
  accentColor?: string;
  /** Custom formatter for scrubbed X positions. */
  formatX?: (x: number) => string;
  /** Custom formatter for the active Y readout. */
  formatValue?: (value: number) => string;
  /** Show formatted tick labels below the bottom axis. Default: false. */
  showXLabels?: boolean;
  /** Dot grid pitch in pixels. Default: 7. */
  dotSpacing?: number;
  /** Theme mode. Defaults to `"auto"`, syncing with `<html>.dark` and OS preference. */
  theme?: 'auto' | 'light' | 'dark';
  /** Canvas height in pixels. Default: 290. */
  height?: number;
  /** Fires whenever the active scrubbed/pinned position changes. */
  onScrub?: (sample: { x: number; value: number; formattedX: string } | null) => void;
  /** Accessible chart label. */
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_EVENTS: DotMatrixEvent[] = [
  { hour: 7.8, amount: 68, color: '#2563EB', label: 'Morning coffee' },
  { hour: 11.2, amount: 82, label: 'Midday espresso' },
  { hour: 16.0, amount: 82, label: 'Afternoon brew' },
];

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (!Number.isFinite(num)) return [245, 245, 245];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function formatHour(hour: number): string {
  const wrapped = ((Math.round(hour * 60) % 1440) + 1440) % 1440;
  const hh = Math.floor(wrapped / 60);
  const mm = wrapped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const compactNumberFmt = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

function useResolvedDarkMode(
  theme: 'auto' | 'light' | 'dark',
  hostRef: React.RefObject<HTMLElement | null>,
): boolean {
  const detect = useCallback(() => {
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    if (typeof document !== 'undefined') {
      const host = hostRef.current;
      if (host && host.closest('.dark, [data-theme="dark"]')) return true;
      const root = document.documentElement;
      if (root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark') {
        return true;
      }
      if (root.classList.contains('light') || root.getAttribute('data-theme') === 'light') {
        return false;
      }
    }
    return false;
  }, [hostRef, theme]);

  const [isDark, setIsDark] = useState(detect);

  useEffect(() => {
    setIsDark(detect());
    if (theme !== 'auto' || typeof document === 'undefined') return;

    const root = document.documentElement;
    const obs = new MutationObserver(() => setIsDark(detect()));
    obs.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    return () => {
      obs.disconnect();
    };
  }, [detect, theme]);

  return isDark;
}

interface SampleResult {
  total: number;
  spineGlow: number;
  tailGlow: number;
  rgb: [number, number, number];
  nearestLabel?: string;
}

interface NormalizedSeriesPoint {
  x: number;
  value: number;
  color?: string;
  label?: string;
}

function evaluateEvents(
  x: number,
  events: Array<DotMatrixEvent & { onset: number }>,
  defaultHalfLife: number,
  riseDuration: number,
  inkHex: string,
): SampleResult {
  let total = 0;
  let spineGlow = 0;
  let tailGlow = 0;
  let weightSum = 0;
  let rAcc = 0;
  let gAcc = 0;
  let bAcc = 0;
  let nearestLabel: string | undefined;
  let bestLabelDist = 1.1;

  const safeRise = Math.max(0.05, riseDuration);

  for (let i = 0; i < events.length; i += 1) {
    const ev = events[i];
    if (x < ev.onset) continue;

    const dt = x - ev.onset;
    const hl = Math.max(0.25, ev.halfLife ?? defaultHalfLife);
    let contrib = 0;
    let localHighlight = 0;

    if (dt < safeRise) {
      const u = dt / safeRise;
      contrib = ev.amount * smoothstep(0, 1, u);
      localHighlight = 0.5 + 0.5 * u;
    } else {
      const afterPeak = dt - safeRise;
      contrib = ev.amount * Math.pow(0.5, afterPeak / hl);
      localHighlight = Math.exp(-afterPeak / Math.max(0.6, hl * 0.22));
    }

    total += contrib;
    spineGlow = Math.max(spineGlow, localHighlight);
    tailGlow = Math.max(
      tailGlow,
      dt < safeRise ? 0.65 : Math.exp(-(dt - safeRise) / (hl * 1.1)),
    );

    const distToPeak = Math.abs(dt - safeRise * 0.7);
    if (ev.label && distToPeak < bestLabelDist) {
      bestLabelDist = distToPeak;
      nearestLabel = ev.label;
    }

    const [r, g, b] = parseHex(ev.color ?? inkHex);
    const recencyWeight = Math.exp(-Math.max(0, dt - safeRise) / 2.2) * (0.4 + ev.amount / 120);
    rAcc += r * recencyWeight;
    gAcc += g * recencyWeight;
    bAcc += b * recencyWeight;
    weightSum += recencyWeight;
  }

  const fallbackRgb = parseHex(inkHex);
  const rgb: [number, number, number] =
    weightSum > 0.0001
      ? [Math.round(rAcc / weightSum), Math.round(gAcc / weightSum), Math.round(bAcc / weightSum)]
      : fallbackRgb;

  return { total, spineGlow, tailGlow, rgb, nearestLabel };
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  return (
    p1 +
    0.5 *
      t *
      (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)))
  );
}

function evaluateDataSeries(
  x: number,
  points: NormalizedSeriesPoint[],
  maxY: number,
  inkHex: string,
  accentColor?: string,
): SampleResult {
  if (points.length === 0) {
    return { total: 0, spineGlow: 0, tailGlow: 0, rgb: parseHex(inkHex) };
  }
  if (points.length === 1) {
    return {
      total: points[0].value,
      spineGlow: 0.7,
      tailGlow: 0.8,
      rgb: parseHex(points[0].color ?? accentColor ?? inkHex),
      nearestLabel: points[0].label,
    };
  }
  if (x <= points[0].x) {
    return {
      total: points[0].value,
      spineGlow: 0.65,
      tailGlow: 0.8,
      rgb: parseHex(points[0].color ?? accentColor ?? inkHex),
      nearestLabel: points[0].label,
    };
  }
  const lastIdx = points.length - 1;
  if (x >= points[lastIdx].x) {
    return {
      total: points[lastIdx].value,
      spineGlow: 0.75,
      tailGlow: 0.85,
      rgb: parseHex(points[lastIdx].color ?? accentColor ?? inkHex),
      nearestLabel: points[lastIdx].label,
    };
  }

  let lo = 0;
  let hi = lastIdx;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].x <= x) lo = mid;
    else hi = mid;
  }

  const p0 = points[Math.max(0, lo - 1)];
  const p1 = points[lo];
  const p2 = points[hi];
  const p3 = points[Math.min(lastIdx, hi + 1)];
  const span = Math.max(1e-6, p2.x - p1.x);
  const t = (x - p1.x) / span;

  const total = Math.max(0, catmullRom(p0.value, p1.value, p2.value, p3.value, t));
  const relLevel = clamp(total / Math.max(1, maxY), 0, 1);
  const slopeNorm = clamp(((p2.value - p1.value) / Math.max(1, maxY)) * 4, -0.35, 0.5);
  const spineGlow = clamp(0.45 + relLevel * 0.4 + Math.max(0, slopeNorm), 0.35, 1);

  const nearest = t < 0.5 ? p1 : p2;
  const chosenColor = nearest.color ?? accentColor ?? inkHex;

  return {
    total,
    spineGlow,
    tailGlow: clamp(0.55 + relLevel * 0.45, 0.5, 1),
    rgb: parseHex(chosenColor),
    nearestLabel: nearest.label,
  };
}

export const DotMatrixChart: React.FC<DotMatrixChartProps> = ({
  events = DEFAULT_EVENTS,
  data,
  defaultRange,
  title,
  halfLife = 5.3,
  riseDuration = 0.85,
  domain,
  startHour = 5.5,
  endHour = 32,
  maxValue,
  threshold,
  thresholdLabel,
  markerHour = 23,
  markerLabel = 'BED 23:00',
  unit = 'MG STILL IN YOU',
  accentColor,
  formatX,
  formatValue,
  showXLabels = false,
  dotSpacing = 7,
  theme = 'auto',
  height = 290,
  onScrub,
  ariaLabel = 'Dot matrix chart',
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDark = useResolvedDarkMode(theme, containerRef);
  const inkHex = isDark ? '#F5F5F5' : '#111113';

  const isRangeMap = Boolean(data && !Array.isArray(data));
  const rangeKeys = useMemo(
    () => (isRangeMap && data && !Array.isArray(data) ? Object.keys(data) : []),
    [data, isRangeMap],
  );
  const [activeRange, setActiveRange] = useState(() =>
    defaultRange && rangeKeys.includes(defaultRange) ? defaultRange : (rangeKeys[0] ?? ''),
  );

  useEffect(() => {
    if (rangeKeys.length > 0 && !rangeKeys.includes(activeRange)) {
      setActiveRange(
        defaultRange && rangeKeys.includes(defaultRange) ? defaultRange : rangeKeys[0],
      );
    }
  }, [activeRange, defaultRange, rangeKeys]);

  const activeRawPoints = useMemo<DotMatrixPoint[] | null>(() => {
    if (!data) return null;
    if (Array.isArray(data)) return data;
    return data[activeRange] ?? data[rangeKeys[0]] ?? [];
  }, [activeRange, data, rangeKeys]);

  const sortedData = useMemo<NormalizedSeriesPoint[] | null>(() => {
    if (!activeRawPoints) return null;
    return activeRawPoints
      .map((pt, index) => ({
        x: pt.date ?? pt.x ?? index,
        value: pt.value,
        color: pt.color,
        label: pt.label,
      }))
      .sort((a, b) => a.x - b.x);
  }, [activeRawPoints]);

  const usesDates = Boolean(
    activeRawPoints?.some((pt) => typeof pt.date === 'number' && pt.date > 1e10),
  );
  const effectiveFormatX = useMemo(() => {
    if (formatX) return formatX;
    if (usesDates) return (x: number) => dateFormatter.format(new Date(x));
    return formatHour;
  }, [formatX, usesDates]);

  const sortedEvents = useMemo(
    () =>
      events
        .map((ev) => ({ ...ev, onset: ev.x ?? ev.hour ?? 0 }))
        .sort((a, b) => a.onset - b.onset),
    [events],
  );

  const [xMin, xMax] = useMemo(() => {
    if (domain) return domain[1] > domain[0] ? domain : [domain[0], domain[0] + 1];
    if (sortedData && sortedData.length >= 2) {
      return [sortedData[0].x, sortedData[sortedData.length - 1].x];
    }
    return [startHour, endHour];
  }, [domain, endHour, sortedData, startHour]);

  const resolvedMaxY = useMemo(() => {
    if (typeof maxValue === 'number' && Number.isFinite(maxValue) && maxValue > 0) {
      return maxValue;
    }
    if (sortedData && sortedData.length > 0) {
      const peak = Math.max(...sortedData.map((d) => d.value), threshold ?? 0, 10);
      return Math.ceil(peak * 1.18);
    }
    return 185;
  }, [maxValue, sortedData, threshold]);

  const effectiveThreshold =
    threshold === undefined ? (sortedData ? null : 50) : threshold;

  const [width, setWidth] = useState(560);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [pinnedX, setPinnedX] = useState<number | null>(null);
  const draggingRef = useRef(false);

  const sampleAt = useCallback(
    (x: number): SampleResult => {
      if (sortedData) {
        return evaluateDataSeries(x, sortedData, resolvedMaxY, inkHex, accentColor);
      }
      return evaluateEvents(x, sortedEvents, halfLife, riseDuration, inkHex);
    },
    [accentColor, halfLife, inkHex, resolvedMaxY, riseDuration, sortedData, sortedEvents],
  );

  const defaultMarkerX = sortedData
    ? xMax
    : clamp(markerHour, xMin, xMax);
  const activeX = hoverX ?? pinnedX ?? defaultMarkerX;
  const isInteractive = hoverX !== null || pinnedX !== null;

  const activeSample = useMemo(() => sampleAt(activeX), [activeX, sampleAt]);
  const activeReading = Math.round(activeSample.total);

  const showSeriesHeader = Boolean(title || isRangeMap);

  const activeHeaderLabel = isInteractive
    ? activeSample.nearestLabel
      ? `${effectiveFormatX(activeX)} · ${activeSample.nearestLabel}`
      : effectiveFormatX(activeX)
    : sortedData
      ? effectiveFormatX(activeX)
      : markerLabel;

  const activeValueText = formatValue
    ? formatValue(activeSample.total)
    : sortedData
      ? compactNumberFmt.format(activeSample.total)
      : unit
        ? `${activeReading} ${unit}`
        : `${activeReading}`;

  const deltaPercent = useMemo(() => {
    if (!sortedData || sortedData.length < 2 || sortedData[0].value === 0) return null;
    return ((activeSample.total - sortedData[0].value) / Math.abs(sortedData[0].value)) * 100;
  }, [activeSample.total, sortedData]);

  useEffect(() => {
    if (!onScrub) return;
    if (!isInteractive) {
      onScrub(null);
      return;
    }
    onScrub({
      x: activeX,
      value: activeSample.total,
      formattedX: effectiveFormatX(activeX),
    });
  }, [activeSample.total, activeX, effectiveFormatX, isInteractive, onScrub]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const nextW = Math.round(el.clientWidth);
      if (nextW > 0) setWidth(nextW);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const plotGeom = useMemo(() => {
    const padL = 20;
    const padR = effectiveThreshold !== null ? 42 : 20;
    const padT = showSeriesHeader ? 16 : 46;
    const padB = showXLabels ? 30 : 22;
    const plotW = Math.max(100, width - padL - padR);
    const plotH = Math.max(100, height - padT - padB);
    return { padL, padR, padT, padB, plotW, plotH };
  }, [effectiveThreshold, height, showSeriesHeader, showXLabels, width]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const { padL, padT, plotW, plotH } = plotGeom;
    const spanX = Math.max(1e-6, xMax - xMin);
    const step = clamp(dotSpacing, 4, 16);
    const cols = Math.floor(plotW / step);
    const rows = Math.floor(plotH / step);
    const stepX = cols > 0 ? plotW / cols : step;
    const stepY = rows > 0 ? plotH / rows : step;

    const bgDotRgb = isDark ? '255, 255, 255' : '17, 17, 20';
    const bgDotAlpha = isDark ? 0.085 : 0.14;

    // 1. Dot-matrix grid + halftone intensity under curve
    for (let col = 0; col <= cols; col += 1) {
      const px = padL + col * stepX;
      const x = xMin + (col / Math.max(1, cols)) * spanX;
      const sample = sampleAt(x);
      const curveVal = sample.total;
      const [r, g, b] = sample.rgb;

      for (let row = 0; row <= rows; row += 1) {
        const py = padT + row * stepY;
        const val = (1 - row / Math.max(1, rows)) * resolvedMaxY;

        let radius = isDark ? 0.72 : 0.8;
        let alpha = bgDotAlpha;
        let fillStyle = `rgba(${bgDotRgb}, ${alpha})`;

        if (curveVal > resolvedMaxY * 0.005) {
          const edgeBand = resolvedMaxY * 0.045;
          const upperMask = 1 - smoothstep(curveVal - edgeBand * 0.6, curveVal + edgeBand, val);
          const lowerMask = smoothstep(-edgeBand, edgeBand * 1.6, val);
          const heightRatio = clamp(val / Math.max(1e-6, curveVal), 0, 1);

          const intensity =
            upperMask *
            lowerMask *
            (0.14 + 0.86 * sample.spineGlow) *
            (0.32 + 0.68 * Math.pow(heightRatio, 0.75)) *
            (0.45 + 0.55 * sample.tailGlow);

          if (intensity > 0.025) {
            if (isDark) {
              radius = 0.75 + clamp(intensity, 0, 1) * 1.95;
              alpha = Math.max(alpha, clamp(0.14 + intensity * 0.86, 0, 1));
            } else {
              // Boost mid-tone contrast on white backgrounds so decay tails stay crisp
              const boosted = Math.pow(clamp(intensity, 0, 1), 0.65);
              radius = 0.95 + boosted * 1.9;
              alpha = Math.max(alpha, clamp(0.28 + boosted * 0.72, 0, 1));
            }
            fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          }
        }

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
    }

    // 2. Dashed horizontal threshold line + right label
    if (effectiveThreshold !== null && effectiveThreshold >= 0 && effectiveThreshold <= resolvedMaxY) {
      const ty = padT + (1 - effectiveThreshold / resolvedMaxY) * plotH;
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(17, 17, 20, 0.28)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, ty);
      ctx.lineTo(padL + plotW, ty);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.48)' : 'rgba(17, 17, 20, 0.65)';
      ctx.font = '400 11px "Geist", "Geist Sans", Inter, -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(thresholdLabel ?? String(effectiveThreshold), padL + plotW + 10, ty);
    }

    // 3. Bottom baseline & subtle tick marks
    const baseY = padT + plotH + 8;
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(17, 17, 20, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, baseY);
    ctx.lineTo(padL + plotW, baseY);
    const tickCount = 9;
    for (let t = 0; t <= tickCount; t += 1) {
      const tx = padL + (t / tickCount) * plotW;
      ctx.moveTo(tx, baseY);
      ctx.lineTo(tx, baseY + 4);
    }
    ctx.stroke();

    if (showXLabels) {
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.38)' : 'rgba(17, 17, 20, 0.55)';
      ctx.font = '400 10px "Geist", "Geist Sans", Inter, -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textBaseline = 'top';
      for (let t = 0; t <= 4; t += 1) {
        const frac = t / 4;
        const tx = padL + frac * plotW;
        ctx.textAlign = t === 0 ? 'left' : t === 4 ? 'right' : 'center';
        ctx.fillText(effectiveFormatX(xMin + frac * spanX), tx, baseY + 7);
      }
    }

    // 4. Vertical marker / scrub hairline
    if (!showSeriesHeader || isInteractive) {
      const markerFrac = clamp((activeX - xMin) / spanX, 0, 1);
      const mx = Math.round(padL + markerFrac * plotW) + 0.5;
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.55)' : 'rgba(17, 17, 20, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx, showSeriesHeader ? padT : 14);
      ctx.lineTo(mx, baseY + 4);
      ctx.stroke();
    }
  }, [
    activeX,
    dotSpacing,
    effectiveFormatX,
    effectiveThreshold,
    height,
    isDark,
    isInteractive,
    plotGeom,
    resolvedMaxY,
    sampleAt,
    showSeriesHeader,
    showXLabels,
    thresholdLabel,
    width,
    xMax,
    xMin,
  ]);

  const xFromPointer = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return defaultMarkerX;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const frac = clamp((x - plotGeom.padL) / Math.max(1, plotGeom.plotW), 0, 1);
      return xMin + frac * (xMax - xMin);
    },
    [defaultMarkerX, plotGeom.padL, plotGeom.plotW, xMax, xMin],
  );

  const markerFrac = clamp((activeX - xMin) / Math.max(1e-6, xMax - xMin), 0, 1);
  const markerPx = plotGeom.padL + markerFrac * plotGeom.plotW;
  const flipLabelLeft = markerPx > width - 195;

  return (
    <div
      className={cx(
        'w-full select-none font-sans overflow-hidden rounded-2xl ring-1 transition-colors duration-200',
        isDark
          ? 'bg-[#09090b] text-neutral-100 ring-white/[0.08]'
          : 'bg-white text-neutral-900 ring-black/[0.08]',
        className,
      )}
      style={{
        boxShadow: isDark
          ? '0 1px 2px rgba(0,0,0,0.08), 0 18px 36px -28px rgba(0,0,0,0.4)'
          : '0 1px 2px rgba(0,0,0,0.04), 0 18px 36px -28px rgba(0,0,0,0.2)',
      }}
    >
      {showSeriesHeader && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4">
          <div className="min-w-0">
            {title && (
              <p
                className={cx(
                  'font-sans text-[11px] uppercase tracking-[0.08em]',
                  isDark ? 'text-neutral-400' : 'text-neutral-500',
                )}
              >
                {title}
              </p>
            )}
            <div className="mt-1 flex items-baseline gap-2.5">
              <span
                className={cx(
                  'font-sans text-2xl font-semibold tracking-tight tabular-nums',
                  isDark ? 'text-neutral-50' : 'text-neutral-900',
                )}
              >
                {activeValueText}
              </span>
              {deltaPercent !== null && (
                <span
                  className={cx(
                    'font-sans text-[11px] tabular-nums',
                    deltaPercent >= 0
                      ? isDark
                        ? 'text-emerald-400'
                        : 'text-emerald-600'
                      : isDark
                        ? 'text-rose-400'
                        : 'text-rose-600',
                  )}
                >
                  {deltaPercent >= 0 ? '+' : ''}
                  {deltaPercent.toFixed(1)}%
                </span>
              )}
              {isInteractive && (
                <span
                  className={cx(
                    'font-sans text-[11px] uppercase tracking-[0.06em]',
                    isDark ? 'text-neutral-400' : 'text-neutral-500',
                  )}
                >
                  {activeHeaderLabel}
                </span>
              )}
            </div>
          </div>

          {rangeKeys.length > 1 && (
            <div
              role="tablist"
              aria-label={`${title ?? 'Chart'} range`}
              className={cx(
                'inline-flex shrink-0 items-center gap-0.5 rounded-full p-0.5',
                isDark ? 'bg-white/[0.06]' : 'bg-black/[0.045]',
              )}
            >
              {rangeKeys.map((key) => {
                const selected = key === activeRange;
                return (
                  <button
                    key={`${uid}-${key}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveRange(key);
                      setHoverX(null);
                      setPinnedX(null);
                    }}
                    className={cx(
                      'cursor-pointer rounded-full px-2.5 py-1 font-sans text-[11px] font-medium transition-colors outline-none focus-visible:outline-none focus-visible:ring-2',
                      isDark
                        ? 'focus-visible:ring-white/40'
                        : 'focus-visible:ring-neutral-400/70',
                      selected
                        ? isDark
                          ? 'bg-white/[0.12] text-neutral-50 shadow-xs'
                          : 'bg-white text-neutral-900 shadow-xs'
                        : isDark
                          ? 'text-neutral-400 hover:text-neutral-100'
                          : 'text-neutral-500 hover:text-neutral-900',
                    )}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div
        ref={containerRef}
        role="img"
        tabIndex={0}
        aria-label={`${ariaLabel}. ${activeHeaderLabel}: ${activeValueText}.`}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.preventDefault();
          draggingRef.current = true;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* scripted pointer */
          }
          const next = xFromPointer(e.clientX);
          setHoverX(next);
          setPinnedX((prev) => (prev !== null && Math.abs(prev - next) < (xMax - xMin) * 0.015 ? null : next));
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' && !draggingRef.current) return;
          const next = xFromPointer(e.clientX);
          setHoverX(next);
          if (draggingRef.current) setPinnedX(next);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
          if (e.pointerType !== 'mouse') setHoverX(null);
        }}
        onPointerLeave={() => {
          if (!draggingRef.current) setHoverX(null);
        }}
        onDoubleClick={() => {
          setHoverX(null);
          setPinnedX(null);
        }}
        onKeyDown={(e) => {
          const span = xMax - xMin;
          const step = e.shiftKey ? span * 0.05 : span * 0.015;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            setPinnedX((prev) => clamp((prev ?? defaultMarkerX) + step, xMin, xMax));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            setPinnedX((prev) => clamp((prev ?? defaultMarkerX) - step, xMin, xMax));
          } else if (e.key === 'Escape') {
            setHoverX(null);
            setPinnedX(null);
          }
        }}
        onBlur={() => {
          setHoverX(null);
          setPinnedX(null);
        }}
        className="relative w-full cursor-crosshair outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 [-webkit-tap-highlight-color:transparent]"
        style={{ height, touchAction: 'pan-y' }}
      >
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />

        {!showSeriesHeader && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 font-sans text-[11px] uppercase leading-[1.35] tracking-[0.06em] tabular-nums"
            style={
              flipLabelLeft
                ? { right: Math.max(12, width - markerPx + 8), textAlign: 'right' }
                : { left: markerPx + 8 }
            }
          >
            <div className={cx('truncate', isDark ? 'text-neutral-400' : 'text-neutral-500')}>
              {activeHeaderLabel}
            </div>
            <div className={cx('font-medium', isDark ? 'text-neutral-100' : 'text-neutral-900')}>
              {activeValueText}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DotMatrixChart;
