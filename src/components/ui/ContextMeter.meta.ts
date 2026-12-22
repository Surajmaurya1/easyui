import type { EasyUIComponentMeta } from '../../types/component';

const meta: EasyUIComponentMeta = {
  title: 'Context Meter',
  description: 'A proportional context-window meter with interactive breakdown rows, live token inspection, and a built-in compact trigger.',
  category: 'Feedback',
  tagline: 'Clean token breakdown for AI context windows',
  badges: ['Accessible', 'AI UI', 'Framer Motion'],
  createdAt: '2026-12-16',
  features: [
    'Spring-animated headline readout with remaining capacity summary',
    'Sleek proportional segmented bar with circular-dot two-column breakdown',
    'Hover or click any segment or row to inspect its token count and share',
    'Built-in top-right Compact action button for triggering context summarization',
    'Honors reduced-motion preferences in both light and dark modes',
  ],
  props: [
    { name: 'used', type: 'number', description: 'Controlled used-token count (defaults to the sum of breakdown items).' },
    { name: 'defaultUsed', type: 'number', default: '0', description: 'Initial used-token count when no breakdown is provided.' },
    { name: 'total', type: 'number', default: '200000', description: 'Total context capacity in tokens.' },
    { name: 'label', type: 'string', default: '"Context"', description: 'Header title displayed at the top left.' },
    { name: 'model', type: 'string', description: 'Optional model pill shown beside the title.' },
    { name: 'breakdown', type: 'ContextMeterBreakdownItem[]', description: 'Categories rendered as proportional segments and inspectable rows.' },
    { name: 'compactLabel', type: 'string', default: '"Compact"', description: 'Label for the top-right action button.' },
    { name: 'onCompact', type: '() => void', description: 'Renders the action button and runs when clicked.' },
    { name: 'showRemaining', type: 'boolean', default: 'true', description: 'Show the remaining-capacity segment at the end of the bar.' },
  ],
  accessibility: [
    'Exposes a semantic progressbar with aria-valuemin, aria-valuemax, aria-valuenow, and aria-valuetext.',
    'Every bar segment and breakdown row is keyboard-focusable with aria-pressed state when pinned.',
    'Honors prefers-reduced-motion by disabling spring transitions.',
  ],
  usageCode: `import { ContextMeter } from "@/components/ui/context-meter";

const breakdown = [
  { label: "Chat", tokens: 96400 },
  { label: "Files", tokens: 42800 },
  { label: "Tools", tokens: 18200 },
  { label: "System", tokens: 10400 },
  { label: "Memory", tokens: 7800 },
];

export function Demo() {
  return <ContextMeter total={200000} breakdown={breakdown} onCompact={() => {}} />;
}`,
};

export default meta;
