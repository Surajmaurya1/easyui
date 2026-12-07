// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "candlestick-chart",
  "name": "Candlestick Chart",
  "tagline": "Professional OHLCV candlestick chart with crosshair, volume, and zoom",
  "description": "A production-ready financial candlestick chart powered by TradingView lightweight-charts, with an OHLCV crosshair, volume bars, wheel zoom, drag panning, range presets, theme-aware styling, and loading, empty, and error states.",
  "category": "Feedback",
  "badges": [
    "Financial",
    "Candlestick",
    "TradingView",
    "Interactive",
    "Data Visualization"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/candlestick-chart",
  "installPromptHash": "9f8f9bdb57c69a90aa383d441bfae162c90d1a268eeec5f2c0a0fe736a7b9000",
  "features": [
    "Accurate OHLC candlestick rendering with theme-aware bullish and bearish colors",
    "Crosshair that follows the pointer and updates a floating OHLCV tooltip plus an inline legend",
    "Volume histogram rendered under the candles on an isolated overlay price scale",
    "Mouse-wheel zoom, drag panning, pinch zoom on touch devices, and double-click reset",
    "Range presets (1M, 3M, 6M, 1Y, All) with an active state and a reset-zoom control",
    "Dynamic right price axis and bottom time axis with locale-aware formatting",
    "Responsive ResizeObserver sizing for desktop, tablet, and mobile layouts",
    "Loading skeleton, empty-data state, and retryable error state",
    "Automatic dark/light theme detection with explicit light, dark, and auto modes",
    "Canvas rendering keeps large OHLCV datasets smooth while React only re-renders the tooltip chrome",
    "Keyboard navigation through visible bars with a screen-reader OHLCV table",
    "Deterministic, realistic sample OHLCV data exported for quick prototypes"
  ],
  "props": [
    {
      "name": "data",
      "type": "readonly CandlestickBar[]",
      "default": "SAMPLE_CANDLESTICK_DATA",
      "description": "OHLCV bars. Accepts daily YYYY-MM-DD strings or UNIX seconds; sorts, de-duplicates, and validates rows."
    },
    {
      "name": "symbol",
      "type": "string",
      "default": "\"NVDA\"",
      "description": "Ticker displayed in the header and accessible labels"
    },
    {
      "name": "name",
      "type": "string",
      "default": "\"NVIDIA Corporation\"",
      "description": "Instrument name shown under the ticker"
    },
    {
      "name": "exchange",
      "type": "string",
      "default": "\"NASDAQ\"",
      "description": "Exchange badge shown next to the symbol; pass an empty string to hide it"
    },
    {
      "name": "currency",
      "type": "string",
      "default": "\"USD\"",
      "description": "ISO currency code used by the default price formatter"
    },
    {
      "name": "locale",
      "type": "string",
      "default": "\"en-US\"",
      "description": "BCP 47 locale for prices, dates, volume, and the chart axis"
    },
    {
      "name": "pricePrecision",
      "type": "number",
      "default": "2",
      "description": "Decimal places used by the default price formatter and axis (clamped to 0–8)"
    },
    {
      "name": "height",
      "type": "number",
      "default": "340",
      "description": "Plot height in pixels, excluding the header and footer"
    },
    {
      "name": "theme",
      "type": "\"light\" | \"dark\" | \"auto\"",
      "default": "\"auto\"",
      "description": "Explicit theme or automatic detection from the nearest .dark ancestor"
    },
    {
      "name": "bullishColor",
      "type": "string",
      "default": "theme-aware green",
      "description": "Custom color for bullish candle bodies and wicks"
    },
    {
      "name": "bearishColor",
      "type": "string",
      "default": "theme-aware red",
      "description": "Custom color for bearish candle bodies and wicks"
    },
    {
      "name": "showGrid",
      "type": "boolean",
      "default": "true",
      "description": "Shows or hides the subtle horizontal and vertical grid"
    },
    {
      "name": "showVolume",
      "type": "boolean",
      "default": "true",
      "description": "Shows or hides the volume histogram and adjusts the candle scale margin"
    },
    {
      "name": "showPreviousClose",
      "type": "boolean",
      "default": "true",
      "description": "Draws a dashed line at the previous close"
    },
    {
      "name": "timeframes",
      "type": "readonly CandlestickTimeframe[]",
      "default": "DEFAULT_CANDLESTICK_TIMEFRAMES",
      "description": "Range shortcuts with a label and a recent-bar count; pass [] to hide them"
    },
    {
      "name": "defaultTimeframe",
      "type": "string",
      "default": "\"3M\"",
      "description": "Label of the range selected on first render"
    },
    {
      "name": "timeVisible",
      "type": "boolean",
      "default": "false",
      "description": "Shows intraday times on the time axis and in the tooltip"
    },
    {
      "name": "loading",
      "type": "boolean",
      "default": "false",
      "description": "Renders a candle skeleton over the plot and sets aria-busy"
    },
    {
      "name": "error",
      "type": "string | null",
      "default": "null",
      "description": "Error message shown in place of the plot"
    },
    {
      "name": "onRetry",
      "type": "() => void",
      "default": "undefined",
      "description": "Retry action rendered inside the error state"
    },
    {
      "name": "onCrosshairMove",
      "type": "(bar: CandlestickBar | null) => void",
      "default": "undefined",
      "description": "Notifies consumers when the hovered or keyboard-selected bar changes"
    },
    {
      "name": "formatPrice",
      "type": "(price: number) => string",
      "default": "Intl currency formatter",
      "description": "Overrides price formatting in the header, axis, legend, and tooltip"
    },
    {
      "name": "formatVolume",
      "type": "(volume: number) => string",
      "default": "compact Intl formatter",
      "description": "Overrides volume formatting in the legend and tooltip"
    },
    {
      "name": "ariaLabel",
      "type": "string",
      "default": "auto-generated",
      "description": "Accessible label for the overall chart section"
    },
    {
      "name": "className",
      "type": "string",
      "default": "\"\"",
      "description": "Additional classes for the chart shell, such as a max width"
    }
  ],
  "accessibility": [
    "The chart region is focusable and exposes a descriptive label with the symbol and bar count",
    "Arrow keys move through the visible bars, Home and End jump to the visible edges, and Escape dismisses the readout",
    "A polite live region announces the date and OHLCV values selected from the keyboard",
    "A visually hidden table mirrors the most recent 24 sessions with date, open, high, low, close, and volume",
    "Loading uses role=\"status\" and aria-busy; errors use role=\"alert\" with an optional retry button",
    "Every toolbar control has a visible focus ring, an accessible label, and aria-pressed for the active range",
    "Theming does not rely on color alone — values are labelled and the candle direction is described in text"
  ],
  "createdAt": "2026-12-07",
  "usageCode": "import {\n  CandlestickChart,\n  SAMPLE_CANDLESTICK_DATA,\n} from \"@/components/ui/candlestick-chart\";\n\nexport function MarketPanel() {\n  return (\n    <CandlestickChart\n      data={SAMPLE_CANDLESTICK_DATA}\n      symbol=\"NVDA\"\n      name=\"NVIDIA Corporation\"\n      exchange=\"NASDAQ\"\n      defaultTimeframe=\"3M\"\n      height={340}\n    />\n  );\n}\n\n// Custom colors, no grid, forced dark theme\n<CandlestickChart\n  data={bars}\n  symbol=\"BTC-USD\"\n  currency=\"USD\"\n  theme=\"dark\"\n  bullishColor=\"#22c55e\"\n  bearishColor=\"#ef4444\"\n  showGrid={false}\n  showVolume\n/>\n\n// Loading, empty, and error states\n<CandlestickChart loading />\n<CandlestickChart data={[]} symbol=\"ACME\" />\n<CandlestickChart error=\"Market data is temporarily unavailable.\" onRetry={refetch} />",
  "dependencies": [
    "lightweight-charts"
  ],
  "files": [
    {
      "path": "src/components/ui/CandlestickChart.tsx",
      "type": "registry:ui",
      "target": "components/ui/candlestick-chart.tsx"
    }
  ]
};

export default component;
