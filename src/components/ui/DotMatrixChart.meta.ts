import type { EasyUIComponentMeta } from '../../types/component';

const meta: EasyUIComponentMeta = {
  title: 'Dot Matrix Chart',
  description: 'A halftone dot-matrix chart supporting both metabolic impulse-decay curves and multi-range Revenue / time-series datasets in light and dark themes.',
  category: 'Feedback',
  tagline: 'Halftone dot-matrix chart for decay curves and time-series metrics',
  badges: ['Canvas', 'Data Visualization', 'Interactive'],
  createdAt: '2026-12-16',
  features: [
    'High-contrast light and dark mode palettes that sync automatically with theme changes',
    'Works as an impulse half-life decay chart (`events`) or a multi-range series chart (`data` like 7D / 30D / 1Y)',
    'Smooth Catmull-Rom interpolation for sparse datasets and exponential decay modeling for impulses',
    'Dashed horizontal threshold line with right-aligned label and optional X-axis labels',
    'Hover scrubbing, click-to-pin marker inspection, keyboard navigation, and `onScrub` callback',
  ],
  props: [
    { name: 'events', type: 'DotMatrixEvent[]', description: 'Impulse events with hour/x, amount, optional label, color, and halfLife.' },
    { name: 'data', type: 'DotMatrixPoint[] | Record<string, DotMatrixPoint[]>', description: 'Time-series array or keyed range datasets (e.g. 7D, 30D, 1Y); compatible with InteractiveAreaChart data.' },
    { name: 'defaultRange', type: 'string', description: 'Initial active range key when `data` is a keyed dictionary.' },
    { name: 'title', type: 'string', description: 'Optional header title shown with headline value and delta percentage.' },
    { name: 'halfLife', type: 'number', default: '5.3', description: 'Default decay half-life in timeline units.' },
    { name: 'threshold', type: 'number | null', default: '50 (null in data mode)', description: 'Horizontal dashed threshold line value.' },
    { name: 'markerHour', type: 'number', default: '23', description: 'Resting vertical marker position in events mode.' },
    { name: 'markerLabel', type: 'string', default: '"BED 23:00"', description: 'Top label above the resting marker readout.' },
    { name: 'unit', type: 'string', default: '"MG STILL IN YOU"', description: 'Unit suffix for the numeric readout.' },
    { name: 'accentColor', type: 'string', description: 'Optional accent color for time-series dots.' },
    { name: 'formatX', type: '(x: number) => string', description: 'Custom X-axis / scrub time formatter.' },
    { name: 'formatValue', type: '(value: number) => string', description: 'Custom Y readout formatter (e.g. currency).' },
    { name: 'showXLabels', type: 'boolean', default: 'false', description: 'Show formatted tick labels below the baseline.' },
    { name: 'theme', type: '"auto" | "light" | "dark"', default: '"auto"', description: 'Color theme mode.' },
    { name: 'onScrub', type: '(sample) => void', description: 'Callback fired when hovering or pinning a timeline position.' },
    { name: 'height', type: 'number', default: '290', description: 'Canvas height in pixels.' },
  ],
  accessibility: [
    'Exposes role="img" with a descriptive aria-label announcing the active marker and value.',
    'Supports Left/Right arrow scrubbing (Shift for larger steps) and Escape to unpin.',
    'Prevents pointer-down focus rings while preserving keyboard focus visibility.',
  ],
  usageCode: `import { DotMatrixChart } from "@/components/ui/dot-matrix-chart";

// 1. Metabolic / decay graph (default)
export function DecayDemo() {
  return <DotMatrixChart />;
}

// 2. Revenue / analytics graph with ranges
export function RevenueDemo({ data }: { data: Record<string, { date: number; value: number }[]> }) {
  return (
    <DotMatrixChart
      title="Revenue"
      data={data}
      defaultRange="30D"
      accentColor="#2563EB"
      formatValue={(v) => \`$\${Math.round(v).toLocaleString()}\`}
      showXLabels
    />
  );
}`,
};

export default meta;
