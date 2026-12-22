// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "context-meter",
  "name": "Context Meter",
  "tagline": "Clean token breakdown for AI context windows",
  "description": "A proportional context-window meter with interactive breakdown rows, live token inspection, and a built-in compact trigger.",
  "category": "Feedback",
  "badges": [
    "Accessible",
    "AI UI",
    "Framer Motion"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/context-meter",
  "installPromptHash": "ed202e1511a7a59ef27ea038df6feb064c5429c6f89685c03f3a7c46dd042016",
  "features": [
    "Spring-animated headline readout with remaining capacity summary",
    "Sleek proportional segmented bar with circular-dot two-column breakdown",
    "Hover or click any segment or row to inspect its token count and share",
    "Built-in top-right Compact action button for triggering context summarization",
    "Honors reduced-motion preferences in both light and dark modes"
  ],
  "props": [
    {
      "name": "used",
      "type": "number",
      "description": "Controlled used-token count (defaults to the sum of breakdown items)."
    },
    {
      "name": "defaultUsed",
      "type": "number",
      "default": "0",
      "description": "Initial used-token count when no breakdown is provided."
    },
    {
      "name": "total",
      "type": "number",
      "default": "200000",
      "description": "Total context capacity in tokens."
    },
    {
      "name": "label",
      "type": "string",
      "default": "\"Context\"",
      "description": "Header title displayed at the top left."
    },
    {
      "name": "model",
      "type": "string",
      "description": "Optional model pill shown beside the title."
    },
    {
      "name": "breakdown",
      "type": "ContextMeterBreakdownItem[]",
      "description": "Categories rendered as proportional segments and inspectable rows."
    },
    {
      "name": "compactLabel",
      "type": "string",
      "default": "\"Compact\"",
      "description": "Label for the top-right action button."
    },
    {
      "name": "onCompact",
      "type": "() => void",
      "description": "Renders the action button and runs when clicked."
    },
    {
      "name": "showRemaining",
      "type": "boolean",
      "default": "true",
      "description": "Show the remaining-capacity segment at the end of the bar."
    }
  ],
  "accessibility": [
    "Exposes a semantic progressbar with aria-valuemin, aria-valuemax, aria-valuenow, and aria-valuetext.",
    "Every bar segment and breakdown row is keyboard-focusable with aria-pressed state when pinned.",
    "Honors prefers-reduced-motion by disabling spring transitions."
  ],
  "createdAt": "2026-12-16",
  "usageCode": "import { ContextMeter } from \"@/components/ui/context-meter\";\n\nconst breakdown = [\n  { label: \"Chat\", tokens: 96400 },\n  { label: \"Files\", tokens: 42800 },\n  { label: \"Tools\", tokens: 18200 },\n  { label: \"System\", tokens: 10400 },\n  { label: \"Memory\", tokens: 7800 },\n];\n\nexport function Demo() {\n  return <ContextMeter total={200000} breakdown={breakdown} onCompact={() => {}} />;\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/ContextMeter.tsx",
      "type": "registry:ui",
      "target": "components/ui/context-meter.tsx"
    }
  ]
};

export default component;
