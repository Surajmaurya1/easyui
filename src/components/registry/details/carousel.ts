// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "carousel",
  "name": "Carousel",
  "tagline": "Swipeable slides with snap, arrows & timer dots",
  "description": "A general-purpose carousel for any content. Swipe, drag, or use the arrows and slides glide into place, while the active dot fills up as an autoplay timer.",
  "category": "Motion",
  "badges": [
    "Any Content",
    "Touch & Drag",
    "Autoplay",
    "Light & Dark"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/carousel",
  "installPromptHash": "ceebdf8bc8a956148e29f1753f1c6443f5e6440f0cc89a5247bb5fcaee33f3a5",
  "features": [
    "Put anything inside: each child becomes a slide",
    "Native scroll snapping on touch and trackpads, with momentum mouse dragging on desktop",
    "Flick velocity carries into a spring, so releases feel continuous",
    "Active dot stretches into a pill and doubles as the autoplay progress bar",
    "Autoplay pauses on hover, on keyboard focus, and when scrolled out of view",
    "Show one or several slides per view with plain Tailwind basis classes",
    "Dots match real stopping points, so multi-slide layouts never have dead dots"
  ],
  "props": [
    {
      "name": "children",
      "type": "React.ReactNode",
      "default": "undefined",
      "description": "Slides; each child becomes one"
    },
    {
      "name": "gap",
      "type": "number",
      "default": "16",
      "description": "Space between slides in px"
    },
    {
      "name": "loop",
      "type": "boolean",
      "default": "false",
      "description": "Arrows and autoplay wrap back to the first slide"
    },
    {
      "name": "autoplay",
      "type": "boolean | number",
      "default": "false",
      "description": "Advance automatically; true is 5 seconds, or pass milliseconds"
    },
    {
      "name": "showArrows",
      "type": "boolean",
      "default": "true",
      "description": "Shows previous and next buttons"
    },
    {
      "name": "showDots",
      "type": "boolean",
      "default": "true",
      "description": "Shows the dot navigation"
    },
    {
      "name": "defaultIndex",
      "type": "number",
      "default": "0",
      "description": "Slide shown first"
    },
    {
      "name": "onIndexChange",
      "type": "(index: number) => void",
      "default": "undefined",
      "description": "Called when the active stop changes"
    },
    {
      "name": "slideClassName",
      "type": "string",
      "default": "undefined",
      "description": "Class for each slide; sets its width, e.g. basis-4/5 sm:basis-1/2"
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Additional class for the wrapper"
    },
    {
      "name": "aria-label",
      "type": "string",
      "default": "'Carousel'",
      "description": "Accessible name for the carousel"
    }
  ],
  "accessibility": [
    "Region with aria-roledescription=\"carousel\" and labelled slide groups",
    "Arrow Left/Right, Home, and End work when the track is focused",
    "Autoplay always has a visible pause button and never starts with prefers-reduced-motion",
    "Slide changes are announced politely, except while autoplay is running"
  ],
  "createdAt": "2026-12-22",
  "usageCode": "import { Carousel } from \"@/components/ui/carousel\";\n\nconst quotes = [\n  { name: \"Maya Chen\", text: \"We shipped the redesign in a week.\" },\n  { name: \"Leo Martins\", text: \"The details feel considered.\" },\n  { name: \"Ana Ruiz\", text: \"Our team stopped arguing about motion.\" },\n];\n\nexport default function Example() {\n  return (\n    <Carousel aria-label=\"Testimonials\" loop autoplay={6000} slideClassName=\"basis-4/5 sm:basis-1/2\">\n      {quotes.map((quote) => (\n        <figure key={quote.name} className=\"h-full rounded-xl border p-6\">\n          <blockquote>{quote.text}</blockquote>\n          <figcaption className=\"mt-4 text-sm opacity-60\">{quote.name}</figcaption>\n        </figure>\n      ))}\n    </Carousel>\n  );\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/Carousel.tsx",
      "type": "registry:ui",
      "target": "components/ui/carousel.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    }
  ]
};

export default component;
