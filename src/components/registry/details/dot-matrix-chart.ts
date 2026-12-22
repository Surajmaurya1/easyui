// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "dot-matrix-chart",
  "name": "Dot Matrix Chart",
  "tagline": "Halftone dot-matrix chart for decay curves and time-series metrics",
  "description": "A halftone dot-matrix chart supporting both metabolic impulse-decay curves and multi-range Revenue / time-series datasets in light and dark themes.",
  "category": "Feedback",
  "badges": [
    "Canvas",
    "Data Visualization",
    "Interactive"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/dot-matrix-chart",
  "installPromptHash": "f88e3b80c10877fc37b1e2a2e7b4747eaccde8d157eba548c94e937f04bc22d8",
  "features": [
    "High-contrast light and dark mode palettes that sync automatically with theme changes",
    "Works as an impulse half-life decay chart (`events`) or a multi-range series chart (`data` like 7D / 30D / 1Y)",
    "Smooth Catmull-Rom interpolation for sparse datasets and exponential decay modeling for impulses",
    "Dashed horizontal threshold line with right-aligned label and optional X-axis labels",
    "Hover scrubbing, click-to-pin marker inspection, keyboard navigation, and `onScrub` callback"
  ],
  "props": [
    {
      "name": "events",
      "type": "DotMatrixEvent[]",
      "description": "Impulse events with hour/x, amount, optional label, color, and halfLife."
    },
    {
      "name": "data",
      "type": "DotMatrixPoint[] | Record<string, DotMatrixPoint[]>",
      "description": "Time-series array or keyed range datasets (e.g. 7D, 30D, 1Y); compatible with InteractiveAreaChart data."
    },
    {
      "name": "defaultRange",
      "type": "string",
      "description": "Initial active range key when `data` is a keyed dictionary."
    },
    {
      "name": "title",
      "type": "string",
      "description": "Optional header title shown with headline value and delta percentage."
    },
    {
      "name": "halfLife",
      "type": "number",
      "default": "5.3",
      "description": "Default decay half-life in timeline units."
    },
    {
      "name": "threshold",
      "type": "number | null",
      "default": "50 (null in data mode)",
      "description": "Horizontal dashed threshold line value."
    },
    {
      "name": "markerHour",
      "type": "number",
      "default": "23",
      "description": "Resting vertical marker position in events mode."
    },
    {
      "name": "markerLabel",
      "type": "string",
      "default": "\"BED 23:00\"",
      "description": "Top label above the resting marker readout."
    },
    {
      "name": "unit",
      "type": "string",
      "default": "\"MG STILL IN YOU\"",
      "description": "Unit suffix for the numeric readout."
    },
    {
      "name": "accentColor",
      "type": "string",
      "description": "Optional accent color for time-series dots."
    },
    {
      "name": "formatX",
      "type": "(x: number) => string",
      "description": "Custom X-axis / scrub time formatter."
    },
    {
      "name": "formatValue",
      "type": "(value: number) => string",
      "description": "Custom Y readout formatter (e.g. currency)."
    },
    {
      "name": "showXLabels",
      "type": "boolean",
      "default": "false",
      "description": "Show formatted tick labels below the baseline."
    },
    {
      "name": "theme",
      "type": "\"auto\" | \"light\" | \"dark\"",
      "default": "\"auto\"",
      "description": "Color theme mode."
    },
    {
      "name": "onScrub",
      "type": "(sample) => void",
      "description": "Callback fired when hovering or pinning a timeline position."
    },
    {
      "name": "height",
      "type": "number",
      "default": "290",
      "description": "Canvas height in pixels."
    }
  ],
  "accessibility": [
    "Exposes role=\"img\" with a descriptive aria-label announcing the active marker and value.",
    "Supports Left/Right arrow scrubbing (Shift for larger steps) and Escape to unpin.",
    "Prevents pointer-down focus rings while preserving keyboard focus visibility."
  ],
  "createdAt": "2026-12-16",
  "usageCode": "import { DotMatrixChart } from \"@/components/ui/dot-matrix-chart\";\n\n// 1. Metabolic / decay graph (default)\nexport function DecayDemo() {\n  return <DotMatrixChart />;\n}\n\n// 2. Revenue / analytics graph with ranges\nexport function RevenueDemo({ data }: { data: Record<string, { date: number; value: number }[]> }) {\n  return (\n    <DotMatrixChart\n      title=\"Revenue\"\n      data={data}\n      defaultRange=\"30D\"\n      accentColor=\"#2563EB\"\n      formatValue={(v) => `$${Math.round(v).toLocaleString()}`}\n      showXLabels\n    />\n  );\n}",
  "dependencies": [],
  "files": [
    {
      "path": "src/components/ui/DotMatrixChart.tsx",
      "type": "registry:ui",
      "target": "components/ui/dot-matrix-chart.tsx"
    }
  ]
};

export default component;
