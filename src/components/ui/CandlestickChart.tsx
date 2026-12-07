"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineStyle,
  createChart,
  type CandlestickData,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";

/* -------------------------------------------------------------------------- */
/*  CandlestickChart                                                           */
/*                                                                             */
/*  A production financial chart built on TradingView's lightweight-charts.    */
/*  Candles, volume, crosshair readout, zoom/pan, theme awareness and complete */
/*  loading / empty / error states. Lightweight-charts is canvas-based, so it  */
/*  stays fast on large OHLCV sets — the component only re-renders chrome.     */
/*                                                                             */
/*  Chart rendering: lightweight-charts (Apache-2.0). The attribution link in */
/*  the footer is required unless the library's own logo is enabled.           */
/* -------------------------------------------------------------------------- */

export type CandlestickChartTheme = "light" | "dark" | "auto";

/** Daily date key (`YYYY-MM-DD`) or UNIX timestamp in seconds. */
export type CandlestickTime = string | number;

export interface CandlestickBar {
  /** `YYYY-MM-DD`, or a UNIX timestamp in seconds for intraday data. */
  time: CandlestickTime;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface CandlestickTimeframe {
  label: string;
  /** Number of most recent bars shown. Use `Infinity` (or a value ≥ data length) for "All". */
  bars: number;
}

export interface CandlestickChartProps {
  /** OHLCV bars. Any order is accepted; duplicates and invalid rows are discarded. */
  data?: readonly CandlestickBar[];
  /** Ticker shown in the header, e.g. "NVDA". */
  symbol?: string;
  /** Company or instrument name. */
  name?: string;
  /** Exchange label shown next to the symbol, e.g. "NASDAQ". */
  exchange?: string;
  /** ISO currency code used by the default price formatter. */
  currency?: string;
  /** BCP 47 locale used for prices, dates and volume. */
  locale?: string;
  /** Decimal places for prices (0–8). */
  pricePrecision?: number;
  /** Plot height in pixels, excluding the header and footer. */
  height?: number;
  /** Explicit theme, or `auto` to follow the nearest `.dark` ancestor / document theme. */
  theme?: CandlestickChartTheme;
  /** Bullish candle color. Defaults to EasyUI's theme-aware green. */
  bullishColor?: string;
  /** Bearish candle color. Defaults to EasyUI's theme-aware red. */
  bearishColor?: string;
  /** Toggle the grid. */
  showGrid?: boolean;
  /** Toggle volume bars below the candles. */
  showVolume?: boolean;
  /** Show a dashed previous-close line. */
  showPreviousClose?: boolean;
  /** Range shortcuts. Set to `[]` to hide the toolbar buttons. */
  timeframes?: readonly CandlestickTimeframe[];
  /** Label of the range selected on first render. */
  defaultTimeframe?: string;
  /** Show intraday times on the time axis and in the tooltip. */
  timeVisible?: boolean;
  /** Loading state; renders a candle skeleton over the plot. */
  loading?: boolean;
  /** Error message; replaces the plot with an error state. */
  error?: string | null;
  /** Optional retry action rendered inside the error state. */
  onRetry?: () => void;
  /** Called with the hovered bar, or `null` when the pointer leaves the data. */
  onCrosshairMove?: (bar: CandlestickBar | null) => void;
  /** Custom price formatter for the header, axis, legend and tooltip. */
  formatPrice?: (price: number) => string;
  /** Custom volume formatter. */
  formatVolume?: (volume: number) => string;
  ariaLabel?: string;
  className?: string;
}

export const DEFAULT_CANDLESTICK_TIMEFRAMES: readonly CandlestickTimeframe[] = [
  { label: "1M", bars: 22 },
  { label: "3M", bars: 66 },
  { label: "6M", bars: 132 },
  { label: "1Y", bars: 252 },
  { label: "All", bars: Number.POSITIVE_INFINITY },
];

/* --------------------------------- utils ---------------------------------- */

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const roundPrice = (value: number) => Math.round(value * 100) / 100;

function withAlpha(color: string, alpha: number) {
  const input = color.trim();

  if (/^#[0-9a-f]{3}$/i.test(input)) {
    const [r, g, b] = input
      .slice(1)
      .split("")
      .map((char) => parseInt(char + char, 16));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  if (/^#[0-9a-f]{6}$/i.test(input)) {
    const value = parseInt(input.slice(1), 16);
    return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
  }

  if (/^rgba?\(/i.test(input)) {
    const channels = input.replace(/^rgba?\(|\)$/gi, "").split(",").map((part) => part.trim());
    return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;
  }

  return input;
}

/* ------------------------------- sample data ------------------------------- */

const SAMPLE_END = Date.UTC(2026, 10, 20); // Friday, Nov 20 2026
const SAMPLE_TARGET_CLOSE = 184.72;

/**
 * Deterministic, realistic daily OHLCV data (≈20 months of trading days).
 * Exported so docs, stories and quick prototypes have something convincing
 * to render without wiring a market data provider first.
 */
export const SAMPLE_CANDLESTICK_DATA: readonly CandlestickBar[] = (() => {
  const tradingDays: number[] = [];
  const cursor = new Date(SAMPLE_END);

  while (tradingDays.length < 420) {
    const weekday = cursor.getUTCDay();
    if (weekday !== 0 && weekday !== 6) tradingDays.unshift(cursor.getTime());
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  const random = createRandom(0x51f2a9);
  let previousClose = 128.4;

  const raw = tradingDays.map((day, index) => {
    const gap = (random() - 0.5) * 0.007;
    const open = previousClose * (1 + gap);
    const cycle = Math.sin(index / 26) * 0.0008 + Math.sin(index / 8) * 0.00035;
    const shock = random() < 0.024 ? (random() < 0.55 ? -1 : 1) * (0.024 + random() * 0.02) : 0;
    const close = open * (1 + 0.0008 + cycle + (random() - 0.5) * 0.02 + shock);
    const high = Math.max(open, close) * (1 + random() * 0.011);
    const low = Math.min(open, close) * (1 - random() * 0.011);
    const range = (high - low) / Math.max(open, 1);
    const volume = Math.round(
      27_000_000 * (0.62 + random() * 0.82 + range * 9) + (shock !== 0 ? 18_000_000 * random() : 0),
    );

    previousClose = close;
    return {
      time: new Date(day).toISOString().slice(0, 10),
      open,
      high,
      low,
      close,
      volume,
    };
  });

  // Finish on a confident green session so the demo readout has a clear
  // direction without faking a monotonic uptrend.
  const finalPrevious = raw[raw.length - 2].close;
  const finalOpen = finalPrevious * 1.003;
  const finalClose = finalPrevious * 1.014;
  raw[raw.length - 1] = {
    ...raw[raw.length - 1],
    open: finalOpen,
    high: finalClose * 1.004,
    low: finalOpen * 0.996,
    close: finalClose,
    volume: 42_300_000,
  };

  const scale = SAMPLE_TARGET_CLOSE / raw[raw.length - 1].close;

  return raw.map((bar) => {
    const open = roundPrice(bar.open * scale);
    const close = roundPrice(bar.close * scale);
    return {
      time: bar.time,
      open,
      high: roundPrice(Math.max(bar.high * scale, open, close)),
      low: roundPrice(Math.min(bar.low * scale, open, close)),
      close,
      volume: bar.volume,
    };
  });
})();

/* --------------------------------- themes ---------------------------------- */

interface ChartPalette {
  surface: string;
  raised: string;
  hover: string;
  text: string;
  muted: string;
  border: string;
  borderStrong: string;
  grid: string;
  crosshair: string;
  labelBackground: string;
  tooltip: string;
  shadow: string;
  up: string;
  down: string;
  upVolume: string;
  downVolume: string;
}

function buildPalette(theme: "light" | "dark", bullishColor?: string, bearishColor?: string): ChartPalette {
  const dark = theme === "dark";
  const up = bullishColor ?? (dark ? "#22c55e" : "#16a34a");
  const down = bearishColor ?? (dark ? "#ef4444" : "#dc2626");

  if (dark) {
    return {
      surface: "#0b0b0c",
      raised: "#18181a",
      hover: "rgba(255, 255, 255, 0.06)",
      text: "#f2f2f3",
      muted: "#8a8a92",
      border: "rgba(255, 255, 255, 0.08)",
      borderStrong: "rgba(255, 255, 255, 0.28)",
      grid: "rgba(255, 255, 255, 0.055)",
      crosshair: "rgba(242, 242, 243, 0.32)",
      labelBackground: "#3f3f46",
      tooltip: "#141416",
      shadow: "0 1px 2px rgba(0, 0, 0, 0.28), 0 24px 48px -32px rgba(0, 0, 0, 0.72)",
      up,
      down,
      upVolume: withAlpha(up, 0.34),
      downVolume: withAlpha(down, 0.3),
    };
  }

  return {
    surface: "#ffffff",
    raised: "#f4f4f5",
    hover: "rgba(10, 10, 10, 0.045)",
    text: "#0a0a0a",
    muted: "#71717a",
    border: "rgba(10, 10, 10, 0.08)",
    borderStrong: "rgba(10, 10, 10, 0.24)",
    grid: "rgba(10, 10, 10, 0.055)",
    crosshair: "rgba(10, 10, 10, 0.3)",
    labelBackground: "#3f3f46",
    tooltip: "#ffffff",
    shadow: "0 1px 2px rgba(15, 15, 20, 0.04), 0 24px 48px -32px rgba(15, 15, 20, 0.18)",
    up,
    down,
    upVolume: withAlpha(up, 0.28),
    downVolume: withAlpha(down, 0.24),
  };
}

/* ------------------------------ data pipeline ------------------------------ */

interface PreparedBar {
  time: Time;
  sourceTime: CandlestickTime;
  timeMs: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function normalizeTime(value: CandlestickTime): { time: Time; timeMs: number } | null {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) return null;
    const seconds = value > 100_000_000_000 ? Math.floor(value / 1000) : Math.floor(value);
    return { time: seconds as UTCTimestamp, timeMs: seconds * 1000 };
  }

  const input = value.trim();
  if (!input) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const timeMs = Date.parse(`${input}T00:00:00Z`);
    return Number.isFinite(timeMs) ? { time: input, timeMs } : null;
  }

  const timeMs = Date.parse(input);
  if (!Number.isFinite(timeMs)) return null;
  const seconds = Math.floor(timeMs / 1000) as UTCTimestamp;
  return { time: seconds, timeMs };
}

/**
 * Sorts, de-duplicates and validates OHLCV rows once. This keeps chart updates
 * predictable and prevents lightweight-charts from throwing on bad input.
 */
function prepareCandlestickData(
  data: readonly CandlestickBar[] | null | undefined,
): PreparedBar[] {
  if (!data?.length) return [];

  const byTime = new Map<string, PreparedBar>();

  for (const bar of data) {
    if (!bar) continue;

    const normalized = normalizeTime(bar.time);
    if (!normalized) continue;

    const { open, high, low, close } = bar;
    if (![open, high, low, close].every((value) => Number.isFinite(value) && value > 0)) continue;

    const safeHigh = Math.max(high, open, close);
    const safeLow = Math.min(low, open, close);
    if (!Number.isFinite(safeHigh) || !Number.isFinite(safeLow) || safeLow <= 0) continue;

    const volume = Number.isFinite(bar.volume) && (bar.volume as number) > 0 ? (bar.volume as number) : 0;

    byTime.set(String(normalized.time), {
      time: normalized.time,
      sourceTime: bar.time,
      timeMs: normalized.timeMs,
      open,
      high: safeHigh,
      low: safeLow,
      close,
      volume,
    });
  }

  return [...byTime.values()].sort((a, b) => a.timeMs - b.timeMs);
}

function toPublicBar(bar: PreparedBar): CandlestickBar {
  return {
    time: bar.sourceTime,
    open: bar.open,
    high: bar.high,
    low: bar.low,
    close: bar.close,
    volume: bar.volume,
  };
}

/* ---------------------------------- icons ---------------------------------- */

function ResetIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
      <path d="M3.2 6.1A5 5 0 1 1 3 9.4" />
      <path d="M3 3.2v3.1h3.1" />
    </svg>
  );
}

function ChartGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="h-5 w-5" aria-hidden>
      <path d="M4 20V10m0 0V4m0 6h3m4 10V14m0 0V8m0 6h3m4 6V12m0 0V5m0 7h3" opacity="0.55" />
      <path d="M3 20h18" />
    </svg>
  );
}

function AlertGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
      <path d="M10.3 4.4 2.6 17.7A2 2 0 0 0 4.3 20.7h15.4a2 2 0 0 0 1.7-3L13.7 4.4a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4m0 3h.01" />
    </svg>
  );
}

function RefreshGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
      <path d="M13.3 7.1A5.4 5.4 0 1 0 8 13.4" />
      <path d="M13.4 3.2v3.9H9.5" />
    </svg>
  );
}

/* -------------------------------- component -------------------------------- */

interface HoverState {
  bar: PreparedBar;
  x: number;
  y: number;
}

export function CandlestickChart({
  data = SAMPLE_CANDLESTICK_DATA,
  symbol = "NVDA",
  name = "NVIDIA Corporation",
  exchange = "NASDAQ",
  currency = "USD",
  locale = "en-US",
  pricePrecision = 2,
  height = 340,
  theme = "auto",
  bullishColor,
  bearishColor,
  showGrid = true,
  showVolume = true,
  showPreviousClose = true,
  timeframes = DEFAULT_CANDLESTICK_TIMEFRAMES,
  defaultTimeframe = "3M",
  timeVisible = false,
  loading = false,
  error = null,
  onRetry,
  onCrosshairMove,
  formatPrice,
  formatVolume,
  ariaLabel,
  className = "",
}: CandlestickChartProps) {
  const uid = useId().replace(/:/g, "");
  const precision = clamp(Math.round(pricePrecision) || 0, 0, 8);

  const shellRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick", Time> | null>(null);
  const volumeRef = useRef<ISeriesApi<"Histogram", Time> | null>(null);
  const previousLineRef = useRef<IPriceLine | null>(null);
  const hoverRafRef = useRef<number | null>(null);
  const pendingHoverRef = useRef<HoverState | null | undefined>(undefined);

  const [detectedTheme, setDetectedTheme] = useState<"light" | "dark">("dark");
  const [hover, setHover] = useState<HoverState | null>(null);
  const [chartWidth, setChartWidth] = useState(640);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [activeTimeframe, setActiveTimeframe] = useState(() => {
    if (timeframes.some((frame) => frame.label === defaultTimeframe)) return defaultTimeframe;
    return timeframes[0]?.label ?? "";
  });
  const [announcement, setAnnouncement] = useState("");

  const resolvedTheme = theme === "auto" ? detectedTheme : theme;
  const palette = useMemo(
    () => buildPalette(resolvedTheme, bullishColor, bearishColor),
    [resolvedTheme, bullishColor, bearishColor],
  );
  const prepared = useMemo(() => prepareCandlestickData(data), [data]);

  const barByTime = useMemo(() => new Map(prepared.map((bar) => [bar.time, bar])), [prepared]);
  const indexByTime = useMemo(() => new Map(prepared.map((bar, index) => [bar.time, index])), [prepared]);

  const barsRef = useRef(prepared);
  const barByTimeRef = useRef(barByTime);
  const indexByTimeRef = useRef(indexByTime);
  const paletteRef = useRef(palette);
  const preparedRef = useRef(prepared);
  const activeTimeframeRef = useRef(activeTimeframe);
  const timeframesRef = useRef(timeframes);
  const onCrosshairMoveRef = useRef(onCrosshairMove);
  const hoverRefState = useRef(hover);

  useEffect(() => {
    barsRef.current = prepared;
    preparedRef.current = prepared;
    barByTimeRef.current = barByTime;
    indexByTimeRef.current = indexByTime;
  }, [prepared, barByTime, indexByTime]);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    activeTimeframeRef.current = activeTimeframe;
  }, [activeTimeframe]);

  useEffect(() => {
    timeframesRef.current = timeframes;
  }, [timeframes]);

  useEffect(() => {
    onCrosshairMoveRef.current = onCrosshairMove;
  }, [onCrosshairMove]);

  useEffect(() => {
    hoverRefState.current = hover;
  }, [hover]);

  /* ----------------------------- formatters ------------------------------ */

  const priceFormatter = useMemo(() => {
    if (formatPrice) return formatPrice;
    try {
      const formatter = new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
      });
      return (value: number) => formatter.format(value);
    } catch {
      return (value: number) => `$${value.toFixed(precision)}`;
    }
  }, [formatPrice, locale, currency, precision]);

  const volumeFormatter = useMemo(() => {
    if (formatVolume) return formatVolume;
    const formatter = new Intl.NumberFormat(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
    });
    return (value: number) => formatter.format(value);
  }, [formatVolume, locale]);

  const shortDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }),
    [locale],
  );

  const tooltipDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        ...(timeVisible ? { hour: "2-digit", minute: "2-digit" } : {}),
        timeZone: "UTC",
      }),
    [locale, timeVisible],
  );

  const dateLabel = useCallback(
    (bar: PreparedBar) => (timeVisible ? tooltipDateFormatter : shortDateFormatter).format(new Date(bar.timeMs)),
    [timeVisible, tooltipDateFormatter, shortDateFormatter],
  );

  const priceFormatterRef = useRef(priceFormatter);
  const dateLabelRef = useRef(dateLabel);

  useEffect(() => {
    priceFormatterRef.current = priceFormatter;
    dateLabelRef.current = dateLabel;
  }, [priceFormatter, dateLabel]);

  /* ---------------------------- theme detection --------------------------- */

  useEffect(() => {
    if (theme !== "auto") {
      setDetectedTheme(theme);
      return;
    }

    if (typeof document === "undefined") return;
    const root = document.documentElement;

    const read = () => {
      const host = shellRef.current;
      const inDarkScope = host ? Boolean(host.closest(".dark")) : false;
      setDetectedTheme(inDarkScope || root.classList.contains("dark") ? "dark" : "light");
    };

    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [theme]);

  /* ------------------------------ hover throttle -------------------------- */

  const scheduleHover = useCallback((next: HoverState | null) => {
    pendingHoverRef.current = next;
    if (typeof requestAnimationFrame === "undefined") {
      setHover(next);
      return;
    }
    if (hoverRafRef.current !== null) return;
    hoverRafRef.current = requestAnimationFrame(() => {
      hoverRafRef.current = null;
      const value = pendingHoverRef.current;
      pendingHoverRef.current = undefined;
      if (value !== undefined) setHover(value);
    });
  }, []);

  useEffect(
    () => () => {
      if (hoverRafRef.current !== null && typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(hoverRafRef.current);
      }
    },
    [],
  );

  /* --------------------------- create chart once -------------------------- */

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const fontFamily =
      typeof window !== "undefined"
        ? getComputedStyle(host).fontFamily || "Geist, 'Geist Sans', Inter, sans-serif"
        : "Geist, 'Geist Sans', Inter, sans-serif";
    const initialWidth = Math.max(280, Math.round(host.clientWidth || 640));
    const colors = paletteRef.current;

    let chart: IChartApi;
    try {
      chart = createChart(host, {
        width: initialWidth,
        height,
        autoSize: false,
        layout: {
          background: { type: ColorType.Solid, color: colors.surface },
          textColor: colors.muted,
          fontSize: 10,
          fontFamily,
          attributionLogo: false,
        },
        grid: {
          vertLines: { color: colors.grid, style: LineStyle.Solid, visible: showGrid },
          horzLines: { color: colors.grid, style: LineStyle.Solid, visible: showGrid },
        },
        rightPriceScale: {
          borderVisible: false,
          entireTextOnly: true,
          alignLabels: true,
          scaleMargins: { top: 0.08, bottom: showVolume ? 0.26 : 0.08 },
        },
        timeScale: {
          borderVisible: false,
          rightOffset: 4,
          barSpacing: initialWidth < 480 ? 6 : 8,
          minBarSpacing: 1.5,
          timeVisible,
          secondsVisible: false,
          lockVisibleTimeRangeOnResize: true,
        },
        crosshair: {
          mode: CrosshairMode.Normal,
          vertLine: {
            color: colors.crosshair,
            width: 1,
            style: LineStyle.Dashed,
            labelVisible: true,
            labelBackgroundColor: colors.labelBackground,
          },
          horzLine: {
            color: colors.crosshair,
            width: 1,
            style: LineStyle.Dashed,
            labelVisible: true,
            labelBackgroundColor: colors.labelBackground,
          },
        },
        localization: {
          locale,
          priceFormatter: priceFormatterRef.current,
        },
        handleScroll: {
          mouseWheel: false,
          pressedMouseMove: true,
          horzTouchDrag: true,
          vertTouchDrag: false,
        },
        handleScale: {
          mouseWheel: true,
          pinch: true,
          axisPressedMouseMove: { time: true, price: false },
          axisDoubleClickReset: { time: true, price: true },
        },
      });
    } catch (cause) {
      setRuntimeError(cause instanceof Error ? cause.message : "The chart could not be initialised.");
      return;
    }

    chartRef.current = chart;

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: colors.up,
      downColor: colors.down,
      wickUpColor: colors.up,
      wickDownColor: colors.down,
      borderVisible: false,
      priceLineVisible: true,
      lastValueVisible: true,
      priceLineWidth: 1,
      priceLineStyle: LineStyle.Dotted,
      priceFormat: {
        type: "price",
        precision,
        minMove: 1 / 10 ** precision,
      },
    });
    candleRef.current = candles;

    const volume = chart.addSeries(HistogramSeries, {
      priceScaleId: "",
      priceFormat: { type: "volume" },
      lastValueVisible: false,
      priceLineVisible: false,
    });
    volumeRef.current = volume;
    volume.priceScale().applyOptions({
      scaleMargins: { top: 0.76, bottom: 0.02 },
    });

    const handleCrosshair = (param: MouseEventParams<Time>) => {
      if (!param.point || !param.time) {
        scheduleHover(null);
        onCrosshairMoveRef.current?.(null);
        return;
      }

      const candle = param.seriesData.get(candles) as CandlestickData<Time> | undefined;
      const bar = barByTimeRef.current.get(param.time);

      if (!candle || !bar) {
        scheduleHover(null);
        onCrosshairMoveRef.current?.(null);
        return;
      }

      scheduleHover({ bar, x: param.point.x, y: param.point.y });
      onCrosshairMoveRef.current?.(toPublicBar(bar));
    };

    chart.subscribeCrosshairMove(handleCrosshair);

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver((entries) => {
        const width = Math.round(entries[0]?.contentRect.width || host.clientWidth || 0);
        if (width > 0) {
          setChartWidth(width);
          chart.applyOptions({ width });
        }
      });
      resizeObserver.observe(host);
    }

    return () => {
      chart.unsubscribeCrosshairMove(handleCrosshair);
      resizeObserver?.disconnect();
      if (hoverRafRef.current !== null && typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(hoverRafRef.current);
        hoverRafRef.current = null;
      }
      chart.remove();
      chartRef.current = null;
      candleRef.current = null;
      volumeRef.current = null;
      previousLineRef.current = null;
    };
    // Chart lifecycle is intentionally created once; every prop below is
    // applied by the granular effects that follow.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --------------------------- range interactions ------------------------- */

  const applyVisibleTimeframe = useCallback((label: string) => {
    const chart = chartRef.current;
    const bars = barsRef.current;
    if (!chart || bars.length === 0) return;

    const frame = timeframesRef.current.find((item) => item.label === label);
    if (!frame || !Number.isFinite(frame.bars) || frame.bars >= bars.length) {
      chart.timeScale().fitContent();
      return;
    }

    chart.timeScale().setVisibleLogicalRange({
      from: Math.max(0, bars.length - frame.bars),
      to: bars.length - 1,
    });
  }, []);

  const chooseTimeframe = (label: string) => {
    setActiveTimeframe(label);
    activeTimeframeRef.current = label;
    applyVisibleTimeframe(label);
  };

  const resetZoom = () => {
    const chart = chartRef.current;
    const bars = barsRef.current;
    if (!chart || bars.length === 0) return;

    chart.timeScale().fitContent();
    const all = timeframesRef.current.find((frame) => !Number.isFinite(frame.bars) || frame.bars >= bars.length);
    setActiveTimeframe(all?.label ?? "");
  };

  /* ------------------------------ apply theme ----------------------------- */

  useEffect(() => {
    const chart = chartRef.current;
    const candles = candleRef.current;
    if (!chart || !candles) return;
    const colors = palette;

    chart.applyOptions({
      layout: {
        background: { type: ColorType.Solid, color: colors.surface },
        textColor: colors.muted,
        fontSize: 10,
      },
      grid: {
        vertLines: { color: colors.grid, visible: showGrid },
        horzLines: { color: colors.grid, visible: showGrid },
      },
      crosshair: {
        vertLine: {
          color: colors.crosshair,
          width: 1,
          style: LineStyle.Dashed,
          labelVisible: true,
          labelBackgroundColor: colors.labelBackground,
        },
        horzLine: {
          color: colors.crosshair,
          width: 1,
          style: LineStyle.Dashed,
          labelVisible: true,
          labelBackgroundColor: colors.labelBackground,
        },
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.08, bottom: showVolume ? 0.26 : 0.08 },
      },
      localization: {
        locale,
        priceFormatter,
      },
    });

    const latest = preparedRef.current[preparedRef.current.length - 1];
    const lastUp = latest ? latest.close >= latest.open : true;
    candles.applyOptions({
      upColor: colors.up,
      downColor: colors.down,
      wickUpColor: colors.up,
      wickDownColor: colors.down,
      borderVisible: false,
      priceLineColor: lastUp ? colors.up : colors.down,
    });

    const volume = volumeRef.current;
    if (volume) {
      volume.applyOptions({ visible: showVolume });
      volume.setData(
        preparedRef.current.map((bar) => ({
          time: bar.time,
          value: bar.volume,
          color: bar.close >= bar.open ? colors.upVolume : colors.downVolume,
        })),
      );
    }
  }, [palette, showGrid, showVolume, locale, priceFormatter]);

  /* ------------------------------- apply data ----------------------------- */

  useEffect(() => {
    const chart = chartRef.current;
    const candles = candleRef.current;
    const volume = volumeRef.current;
    if (!chart || !candles || !volume) return;

    const colors = paletteRef.current;

    try {
      candles.setData(
        prepared.map((bar) => ({
          time: bar.time,
          open: bar.open,
          high: bar.high,
          low: bar.low,
          close: bar.close,
        })),
      );

      volume.setData(
        prepared.map((bar) => ({
          time: bar.time,
          value: bar.volume,
          color: bar.close >= bar.open ? colors.upVolume : colors.downVolume,
        })),
      );

      if (previousLineRef.current) {
        candles.removePriceLine(previousLineRef.current);
        previousLineRef.current = null;
      }

      if (showPreviousClose && prepared.length > 1) {
        previousLineRef.current = candles.createPriceLine({
          price: prepared[prepared.length - 2].close,
          color: colors.muted,
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          axisLabelVisible: false,
          title: "",
        });
      }

      const latest = prepared[prepared.length - 1];
      candles.applyOptions({
        priceLineColor: latest && latest.close < latest.open ? colors.down : colors.up,
      });

      applyVisibleTimeframe(activeTimeframeRef.current);
      setRuntimeError(null);
    } catch (cause) {
      setRuntimeError(cause instanceof Error ? cause.message : "Unable to render the supplied OHLCV data.");
    }
    // Palette changes are handled by the theme effect above, so this effect
    // only owns series data and the visible range.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prepared, showPreviousClose]);

  /* --------------------------- height / resizing -------------------------- */

  useEffect(() => {
    chartRef.current?.applyOptions({ height });
  }, [height]);

  useEffect(() => {
    chartRef.current?.applyOptions({ timeScale: { timeVisible, secondsVisible: false } });
  }, [timeVisible]);

  /* -------------------------------- derived ------------------------------- */

  const lastBar = prepared[prepared.length - 1];
  const previousBar = prepared[prepared.length - 2];
  const change = lastBar && previousBar ? lastBar.close - previousBar.close : 0;
  const changePercent = lastBar && previousBar && previousBar.close !== 0 ? (change / previousBar.close) * 100 : 0;
  const changeUp = change > 0;
  const changeDown = change < 0;

  const hoveredIndex = hover ? indexByTime.get(hover.bar.time) : undefined;
  const hoveredPrevious = hoveredIndex !== undefined && hoveredIndex > 0 ? prepared[hoveredIndex - 1] : undefined;
  const hoveredChange =
    hover && hoveredPrevious && hoveredPrevious.close !== 0
      ? ((hover.bar.close - hoveredPrevious.close) / hoveredPrevious.close) * 100
      : null;

  const readout = hover?.bar ?? lastBar;
  const errorMessage = error || runtimeError;
  const canShowPlot = !loading && !errorMessage && prepared.length > 0;

  useEffect(() => {
    if (canShowPlot) return;
    setHover(null);
    setAnnouncement("");
    onCrosshairMoveRef.current?.(null);
  }, [canShowPlot]);

  /* ------------------------------ keyboard nav ---------------------------- */

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!canShowPlot) return;

    const chart = chartRef.current;
    const candles = candleRef.current;
    const bars = barsRef.current;
    if (!chart || !candles || bars.length === 0) return;

    const visible = chart.timeScale().getVisibleLogicalRange();
    let first = 0;
    let last = bars.length - 1;

    if (visible) {
      first = clamp(Math.ceil(visible.from), 0, bars.length - 1);
      last = clamp(Math.floor(visible.to), 0, bars.length - 1);
    }
    if (first > last) {
      first = 0;
      last = bars.length - 1;
    }

    const current = hoverRefState.current?.bar;
    const currentIndex = current ? indexByTimeRef.current.get(current.time) : undefined;
    let nextIndex = currentIndex ?? last;

    if (event.key === "ArrowRight") nextIndex = clamp(nextIndex + 1, first, last);
    else if (event.key === "ArrowLeft") nextIndex = clamp(nextIndex - 1, first, last);
    else if (event.key === "Home") nextIndex = first;
    else if (event.key === "End") nextIndex = last;
    else if (event.key === "Escape") {
      chart.clearCrosshairPosition();
      setHover(null);
      onCrosshairMoveRef.current?.(null);
      return;
    } else {
      return;
    }

    event.preventDefault();

    const bar = bars[nextIndex];
    if (!bar) return;

    const x = chart.timeScale().timeToCoordinate(bar.time);
    const y = candles.priceToCoordinate(bar.close);
    if (x !== null && y !== null) {
      setHover({ bar, x: Number(x), y: Number(y) });
    }
    chart.setCrosshairPosition(bar.close, bar.time, candles);
    onCrosshairMoveRef.current?.(toPublicBar(bar));
    setAnnouncement(
      `${dateLabelRef.current(bar)}. Open ${priceFormatterRef.current(bar.open)}, high ${priceFormatterRef.current(
        bar.high,
      )}, low ${priceFormatterRef.current(bar.low)}, close ${priceFormatterRef.current(
        bar.close,
      )}, volume ${volumeFormatter(bar.volume)}.`,
    );
  };

  const clearKeyboardCrosshair = () => {
    chartRef.current?.clearCrosshairPosition();
    setHover(null);
    onCrosshairMoveRef.current?.(null);
  };

  const tickerMark = symbol.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() || "—";

  const shellStyle = {
    "--cc-surface": palette.surface,
    "--cc-raised": palette.raised,
    "--cc-hover": palette.hover,
    "--cc-text": palette.text,
    "--cc-muted": palette.muted,
    "--cc-border": palette.border,
    "--cc-border-strong": palette.borderStrong,
    "--cc-up": palette.up,
    "--cc-down": palette.down,
    "--cc-tooltip": palette.tooltip,
    "--cc-shadow": palette.shadow,
  } as CSSProperties;

  const tooltipWidth = 196;
  const tooltipHeight = 172;
  const tooltipLeft = hover
    ? clamp(hover.x + 16, 8, Math.max(8, chartWidth - tooltipWidth - 8))
    : 0;
  const tooltipTop = hover
    ? clamp(
        hover.y + tooltipHeight + 20 > height ? hover.y - tooltipHeight - 14 : hover.y + 14,
        8,
        Math.max(8, height - tooltipHeight - 8),
      )
    : 0;

  const directionColor = (bar: PreparedBar | undefined) =>
    !bar || bar.close === bar.open ? palette.muted : bar.close > bar.open ? palette.up : palette.down;

  const headerChangeLabel = lastBar
    ? `${change >= 0 ? "+" : "−"}${priceFormatter(Math.abs(change))} (${Math.abs(changePercent).toFixed(2)}%)`
    : "—";

  return (
    <section
      ref={shellRef}
      aria-busy={loading || undefined}
      aria-label={ariaLabel ?? `${symbol} candlestick chart`}
      className={cx(
        "relative w-full min-w-0 overflow-hidden rounded-[20px] bg-[var(--cc-surface)] font-sans text-[var(--cc-text)] ring-1 ring-[var(--cc-border)]",
        className,
      )}
      style={{ ...shellStyle, boxShadow: palette.shadow }}
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-[var(--cc-raised)] text-[10px] font-semibold tracking-[0.04em] text-[var(--cc-text)] ring-1 ring-[var(--cc-border)]"
          >
            {tickerMark}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-[13px] font-semibold leading-tight tracking-[-0.01em]">{symbol}</h3>
              {exchange && (
                <span className="shrink-0 rounded-[4px] px-1 py-px text-[8.5px] font-medium uppercase tracking-[0.08em] text-[var(--cc-muted)] ring-1 ring-[var(--cc-border)]">
                  {exchange}
                </span>
              )}
            </div>
            <p className="truncate text-[11px] leading-tight text-[var(--cc-muted)]">{name}</p>
          </div>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-1">
          {timeframes.length > 0 && (
            <div
              role="group"
              aria-label="Chart range"
              className="-mx-1 flex max-w-full items-center gap-0.5 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {timeframes.map((frame) => {
                const active = frame.label === activeTimeframe;
                return (
                  <button
                    key={frame.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseTimeframe(frame.label)}
                    className={cx(
                      "h-7 shrink-0 rounded-md px-2 text-[10.5px] font-medium tabular-nums outline-none transition-[background-color,color,box-shadow] duration-150",
                      "hover:bg-[var(--cc-hover)] focus-visible:ring-2 focus-visible:ring-[var(--cc-border-strong)]",
                      active
                        ? "bg-[var(--cc-raised)] text-[var(--cc-text)] shadow-[inset_0_0_0_1px_var(--cc-border)]"
                        : "text-[var(--cc-muted)]",
                    )}
                  >
                    {frame.label}
                  </button>
                );
              })}
            </div>
          )}

          <span aria-hidden className="mx-0.5 h-4 w-px bg-[var(--cc-border)]" />

          <button
            type="button"
            onClick={resetZoom}
            title="Reset zoom"
            aria-label="Reset chart zoom"
            className="grid h-7 w-7 place-items-center rounded-md text-[var(--cc-muted)] outline-none transition-[background-color,color] duration-150 hover:bg-[var(--cc-hover)] hover:text-[var(--cc-text)] focus-visible:ring-2 focus-visible:ring-[var(--cc-border-strong)]"
          >
            <ResetIcon />
          </button>
        </div>
      </header>

      {/* Price summary */}
      <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2 px-4 pb-3 pt-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums sm:text-[28px]">
              {lastBar ? priceFormatter(lastBar.close) : "—"}
            </span>
            <span
              className="text-[11.5px] font-medium tabular-nums"
              style={{
                color: changeUp ? palette.up : changeDown ? palette.down : palette.muted,
              }}
            >
              {lastBar ? headerChangeLabel : "No data"}
            </span>
          </div>
          <p className="mt-1.5 text-[10.5px] text-[var(--cc-muted)]">
            {lastBar ? `As of ${shortDateFormatter.format(new Date(lastBar.timeMs))}` : "Waiting for market data"}
            {lastBar && lastBar.volume > 0 ? ` · Vol ${volumeFormatter(lastBar.volume)}` : ""}
          </p>
        </div>

        <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 pb-0.5 text-[10px] tabular-nums text-[var(--cc-muted)]">
          {readout ? (
            <>
              <li>
                O <span className="ml-0.5 text-[var(--cc-text)]">{priceFormatter(readout.open)}</span>
              </li>
              <li>
                H <span className="ml-0.5 text-[var(--cc-text)]">{priceFormatter(readout.high)}</span>
              </li>
              <li>
                L <span className="ml-0.5 text-[var(--cc-text)]">{priceFormatter(readout.low)}</span>
              </li>
              <li>
                C{" "}
                <span className="ml-0.5" style={{ color: directionColor(readout) }}>
                  {priceFormatter(readout.close)}
                </span>
              </li>
              <li className="hidden sm:block">
                V <span className="ml-0.5 text-[var(--cc-text)]">{volumeFormatter(readout.volume)}</span>
              </li>
            </>
          ) : (
            <li>No OHLCV data</li>
          )}
        </ol>
      </div>

      {/* Plot */}
      <div
        className="relative border-t border-[var(--cc-border)] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--cc-border-strong)]"
        style={{ height, touchAction: "pan-y" }}
        tabIndex={canShowPlot ? 0 : -1}
        onKeyDown={handleKeyDown}
        onBlur={clearKeyboardCrosshair}
        aria-label={
          prepared.length > 0
            ? `${symbol} price chart with ${prepared.length} bars. Use the left and right arrow keys to inspect OHLCV values.`
            : `${symbol} price chart. No data available.`
        }
        aria-describedby={`${uid}-chart-help`}
      >
        <div ref={hostRef} className="absolute inset-0" aria-hidden={!canShowPlot} />

        {/* Floating tooltip */}
        <div
          aria-hidden
          className={cx(
            "pointer-events-none absolute left-0 top-0 z-10 w-[196px] rounded-xl border border-[var(--cc-border)] bg-[var(--cc-tooltip)] px-3 py-2.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.28)] transition-opacity duration-100",
            hover && canShowPlot ? "opacity-100" : "opacity-0",
          )}
          style={{
            transform: `translate(${tooltipLeft}px, ${tooltipTop}px)`,
            willChange: "transform",
          }}
        >
          {hover && (
            <>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <p className="text-[10px] font-medium text-[var(--cc-muted)]">{tooltipDateFormatter.format(new Date(hover.bar.timeMs))}</p>
                {hoveredChange !== null && (
                  <span
                    className="rounded-[4px] px-1 py-px text-[9px] font-medium tabular-nums"
                    style={{
                      color: hoveredChange >= 0 ? palette.up : palette.down,
                      background: withAlpha(hoveredChange >= 0 ? palette.up : palette.down, 0.12),
                    }}
                  >
                    {hoveredChange >= 0 ? "+" : ""}
                    {hoveredChange.toFixed(2)}%
                  </span>
                )}
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] tabular-nums">
                {[
                  ["Open", priceFormatter(hover.bar.open)],
                  ["High", priceFormatter(hover.bar.high)],
                  ["Low", priceFormatter(hover.bar.low)],
                  ["Close", priceFormatter(hover.bar.close)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-2">
                    <dt className="text-[var(--cc-muted)]">{label}</dt>
                    <dd className="font-medium text-[var(--cc-text)]">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-1.5 flex items-baseline justify-between gap-2 border-t border-[var(--cc-border)] pt-1.5 text-[10.5px] tabular-nums">
                <span className="text-[var(--cc-muted)]">Volume</span>
                <span className="font-medium text-[var(--cc-text)]">{volumeFormatter(hover.bar.volume)}</span>
              </div>
            </>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[var(--cc-surface)]"
            role="status"
            aria-live="polite"
          >
            <div className="flex h-24 items-end gap-1 opacity-30 motion-safe:animate-pulse motion-reduce:animate-none" aria-hidden>
              {[34, 52, 41, 66, 48, 74, 44, 61, 53, 78, 58, 70, 47, 64, 55, 72, 42, 60, 50, 68].map((bar, index) => (
                <span
                  key={index}
                  className="w-1.5 rounded-[2px] bg-[var(--cc-muted)]"
                  style={{ height: `${bar}%` }}
                />
              ))}
            </div>
            <p className="text-[11px] font-medium text-[var(--cc-muted)]">Loading market data…</p>
          </div>
        )}

        {/* Error */}
        {!loading && errorMessage && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[var(--cc-surface)] px-6 text-center" role="alert">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--cc-raised)] text-[var(--cc-muted)] ring-1 ring-[var(--cc-border)]">
              <AlertGlyph />
            </span>
            <p className="mt-1 text-[12.5px] font-semibold text-[var(--cc-text)]">Chart unavailable</p>
            <p className="max-w-[280px] text-[10.5px] leading-relaxed text-[var(--cc-muted)]">{errorMessage}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-1.5 inline-flex h-7 items-center gap-1.5 rounded-md bg-[var(--cc-raised)] px-2.5 text-[10.5px] font-medium text-[var(--cc-text)] outline-none ring-1 ring-[var(--cc-border)] transition-colors hover:bg-[var(--cc-hover)] focus-visible:ring-2 focus-visible:ring-[var(--cc-border-strong)]"
              >
                <RefreshGlyph />
                Try again
              </button>
            )}
          </div>
        )}

        {/* Empty */}
        {!loading && !errorMessage && prepared.length === 0 && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[var(--cc-surface)] px-6 text-center">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--cc-raised)] text-[var(--cc-muted)] ring-1 ring-[var(--cc-border)]">
              <ChartGlyph />
            </span>
            <p className="mt-1 text-[12.5px] font-semibold text-[var(--cc-text)]">No market data</p>
            <p className="max-w-[280px] text-[10.5px] leading-relaxed text-[var(--cc-muted)]">
              There are no candles for this symbol and range yet. Add OHLCV rows to the data prop to render the chart.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--cc-border)] px-4 py-2 text-[9.5px] text-[var(--cc-muted)] sm:px-5">
        <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span>Scroll to zoom</span>
          <span aria-hidden>·</span>
          <span>Drag to pan</span>
          <span aria-hidden>·</span>
          <span className="hidden sm:inline">Double-click to reset</span>
        </span>
        <a
          href="https://www.tradingview.com/"
          target="_blank"
          rel="noreferrer noopener"
          className="tabular-nums transition-colors hover:text-[var(--cc-text)]"
        >
          Charts by TradingView
        </a>
      </footer>

      <p id={`${uid}-chart-help`} className="sr-only">
        Use the left and right arrow keys to move through bars, Home and End to jump to the edges of the visible range,
        and Escape to dismiss the readout.
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Screen-reader table for the most recent sessions */}
      {prepared.length > 0 && (
        <table className="sr-only">
          <caption>{`${symbol} recent OHLCV data`}</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Open</th>
              <th scope="col">High</th>
              <th scope="col">Low</th>
              <th scope="col">Close</th>
              <th scope="col">Volume</th>
            </tr>
          </thead>
          <tbody>
            {prepared
              .slice(-24)
              .reverse()
              .map((bar) => (
                <tr key={String(bar.time)}>
                  <th scope="row">{shortDateFormatter.format(new Date(bar.timeMs))}</th>
                  <td>{priceFormatter(bar.open)}</td>
                  <td>{priceFormatter(bar.high)}</td>
                  <td>{priceFormatter(bar.low)}</td>
                  <td>{priceFormatter(bar.close)}</td>
                  <td>{volumeFormatter(bar.volume)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default CandlestickChart;
