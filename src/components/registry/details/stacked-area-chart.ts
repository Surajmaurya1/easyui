// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "stacked-area-chart",
  "name": "Stacked Area Chart",
  "tagline": "Multi-series stacked balance chart with filter chips and timeline pins",
  "description": "A responsive multi-series stacked area chart with timeframe switcher, toggleable asset filter chips, interactive scrubbing tooltip, and overlaid actor milestone pins.",
  "category": "Feedback",
  "badges": [
    "SVG",
    "Chart",
    "Framer Motion",
    "Interactive"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/stacked-area-chart",
  "installPromptHash": "17fa04973f3406830a2fa59ddd3dc36a1d752e5897fb31d7a23cdd8d0164ed3e",
  "features": [
    "Multi-series stacked area bands supporting both crisp segments and smooth curves",
    "Interactive asset filter chips that dynamically re-stack layers and recalculate KPI totals",
    "Toggleable following/milestone avatar pins with vertical hairlines and axis ring markers",
    "Crosshair scrubbing tooltip displaying exact snapshot total and per-series breakdown",
    "Full light and dark theme adaptation with keyboard navigation and reduced-motion support"
  ],
  "props": [
    {
      "name": "title",
      "type": "string",
      "default": "\"Balance\"",
      "description": "Headline label shown above the KPI balance."
    },
    {
      "name": "series",
      "type": "StackedAreaSeries[]",
      "default": "DEFAULT_STACKED_SERIES",
      "description": "Stacked layers ordered bottom-to-top with colors and labels."
    },
    {
      "name": "ranges",
      "type": "Record<string, StackedAreaRangeData>",
      "default": "DEFAULT_STACKED_RANGES",
      "description": "Timeframe datasets keyed by range label (e.g. 24h, 7d, 30d)."
    },
    {
      "name": "defaultRange",
      "type": "string",
      "default": "\"7d\"",
      "description": "Initial active timeframe key."
    },
    {
      "name": "smooth",
      "type": "boolean",
      "default": "false",
      "description": "Use smooth Catmull-Rom curves instead of polygonal segments."
    },
    {
      "name": "height",
      "type": "number",
      "default": "224",
      "description": "SVG plot height in pixels."
    },
    {
      "name": "showFollowing",
      "type": "boolean",
      "description": "Controlled toggle state for overlaid actor/milestone pins."
    },
    {
      "name": "defaultShowFollowing",
      "type": "boolean",
      "default": "true",
      "description": "Initial visibility state for overlaid pins."
    },
    {
      "name": "followingLabel",
      "type": "string",
      "default": "\"Show following\"",
      "description": "Caption beside the pin visibility switch."
    },
    {
      "name": "hiddenSeries",
      "type": "string[]",
      "description": "Controlled list of excluded series keys."
    },
    {
      "name": "onHiddenSeriesChange",
      "type": "(keys: string[]) => void",
      "description": "Callback fired when toggling series filter chips."
    },
    {
      "name": "formatValue",
      "type": "(value: number) => string",
      "description": "Custom KPI balance formatter."
    },
    {
      "name": "className",
      "type": "string",
      "description": "Additional Tailwind classes for the outer card."
    }
  ],
  "accessibility": [
    "Exposes role=\"img\" on the chart canvas with ArrowLeft/ArrowRight scrubbing and Escape reset.",
    "Timeframe buttons use ARIA tablist/tab semantics with aria-selected.",
    "Filter pills use aria-pressed and the following toggle uses role=\"switch\" with aria-checked.",
    "Honors prefers-reduced-motion by disabling spring and reveal animations."
  ],
  "createdAt": "2026-12-17",
  "usageCode": "import { StackedAreaChart } from \"@/components/ui/stacked-area-chart\";\n\nexport function PortfolioBalanceDemo() {\n  return (\n    <div className=\"mx-auto w-full max-w-2xl\">\n      <StackedAreaChart title=\"Balance\" defaultRange=\"7d\" />\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/StackedAreaChart.tsx",
      "type": "registry:ui",
      "target": "components/ui/stacked-area-chart.tsx"
    }
  ]
};

export default component;
