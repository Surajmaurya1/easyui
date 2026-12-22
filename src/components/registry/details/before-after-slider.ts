// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "before-after-slider",
  "name": "Before After Slider",
  "tagline": "Clean image comparison with a hairline divider",
  "description": "A minimal image comparison slider with pointer, touch, and keyboard support.",
  "category": "Motion",
  "badges": [
    "Accessible",
    "Responsive",
    "Framer Motion"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/before-after-slider",
  "installPromptHash": "d291f5eb1086e4fdc6464c58271032ba0e485f7e10c8a54af6721a670e0ba499",
  "features": [
    "Horizontal and vertical comparison with aligned image layers",
    "Hairline divider and tactile handle with spring feedback",
    "Percentage readout shown only on hover, drag, or focus",
    "Pointer capture, double-click reset, and full keyboard navigation",
    "Honors reduced-motion preferences"
  ],
  "props": [
    {
      "name": "before",
      "type": "BeforeAfterImage",
      "description": "Left / top image with src, alt, and optional label."
    },
    {
      "name": "after",
      "type": "BeforeAfterImage",
      "description": "Right / bottom image with src, alt, and optional label."
    },
    {
      "name": "orientation",
      "type": "\"horizontal\" | \"vertical\"",
      "default": "\"horizontal\"",
      "description": "Comparison axis and drag direction."
    },
    {
      "name": "initialPosition",
      "type": "number",
      "default": "50",
      "description": "Starting divider position from 0 to 100."
    },
    {
      "name": "showLabels",
      "type": "boolean",
      "default": "true",
      "description": "Whether to show corner before and after labels."
    },
    {
      "name": "showPercentage",
      "type": "boolean",
      "default": "true",
      "description": "Whether to show the percentage badge while interacting."
    },
    {
      "name": "aspectRatio",
      "type": "number | string",
      "default": "16 / 10",
      "description": "Stage aspect ratio."
    },
    {
      "name": "onChange",
      "type": "(position: number) => void",
      "description": "Called when the divider position changes."
    }
  ],
  "accessibility": [
    "Exposes role=\"slider\" with aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext, and aria-orientation.",
    "Supports arrow keys, Shift acceleration, PageUp/PageDown, Home, and End.",
    "Honors reduced-motion preferences."
  ],
  "createdAt": "2026-12-16",
  "usageCode": "import { BeforeAfterSlider } from \"@/components/ui/before-after-slider\";\n\nconst before = {\n  src: \"/images/loft-before.jpg\",\n  alt: \"Interior before retouching\",\n  label: \"Before\",\n  imageClassName: \"saturate-50 brightness-90\",\n};\n\nconst after = {\n  src: \"/images/loft-after.jpg\",\n  alt: \"Interior after retouching\",\n  label: \"After\",\n};\n\nexport function Demo() {\n  return <BeforeAfterSlider before={before} after={after} />;\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/BeforeAfterSlider.tsx",
      "type": "registry:ui",
      "target": "components/ui/before-after-slider.tsx"
    }
  ]
};

export default component;
