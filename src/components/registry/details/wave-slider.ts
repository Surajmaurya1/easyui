// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "wave-slider",
  "name": "Wave Slider",
  "tagline": "A thumbless bar slider with a velocity-driven wake",
  "description": "A thumbless bar-array range slider where fast drags send a spring-like wake across swept bars.",
  "category": "Forms",
  "badges": [
    "Accessible",
    "Interactive",
    "Physics"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/wave-slider",
  "installPromptHash": "8f627bdf97aad3987cc9b483dc359cdf9b8e2bacd9d0d33a4f218f6adefa2ab5",
  "features": [
    "Thumbless row of vertical bars that fill cleanly up to the active value",
    "Drag speed transfers energy to swept bars, creating a physical wake that settles smoothly",
    "Writes transforms directly to bar refs inside requestAnimationFrame with zero idle loops",
    "Controlled and uncontrolled modes with keyboard and pointer capture support",
    "Honors reduced-motion preferences"
  ],
  "props": [
    {
      "name": "value",
      "type": "number",
      "description": "Controlled value."
    },
    {
      "name": "defaultValue",
      "type": "number",
      "default": "50",
      "description": "Initial value for uncontrolled usage."
    },
    {
      "name": "min",
      "type": "number",
      "default": "0",
      "description": "Minimum value."
    },
    {
      "name": "max",
      "type": "number",
      "default": "100",
      "description": "Maximum value."
    },
    {
      "name": "step",
      "type": "number",
      "default": "1",
      "description": "Step increment."
    },
    {
      "name": "bars",
      "type": "number",
      "default": "36",
      "description": "Number of bars along the track (12 to 64)."
    },
    {
      "name": "wake",
      "type": "number",
      "default": "60",
      "description": "Wake height intensity from 0 to 100."
    },
    {
      "name": "showValue",
      "type": "boolean",
      "default": "true",
      "description": "Whether to display the reading beside the bars."
    },
    {
      "name": "formatValue",
      "type": "(value: number) => string",
      "description": "Custom value formatter."
    },
    {
      "name": "onChange",
      "type": "(value: number) => void",
      "description": "Called whenever the value changes."
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "Disables interaction."
    }
  ],
  "accessibility": [
    "Exposes role=\"slider\" with aria-valuemin, aria-valuemax, aria-valuenow, and aria-valuetext.",
    "Supports arrow keys, Shift acceleration, PageUp/PageDown, Home, and End.",
    "Disables vertical wake scaling when prefers-reduced-motion is enabled."
  ],
  "createdAt": "2026-12-16",
  "usageCode": "import { useState } from \"react\";\nimport { WaveSlider } from \"@/components/ui/wave-slider\";\n\nexport function Demo() {\n  const [value, setValue] = useState(50);\n  return <WaveSlider value={value} onChange={setValue} />;\n}",
  "dependencies": [],
  "files": [
    {
      "path": "src/components/ui/WaveSlider.tsx",
      "type": "registry:ui",
      "target": "components/ui/wave-slider.tsx"
    }
  ]
};

export default component;
