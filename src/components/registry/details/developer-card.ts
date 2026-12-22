// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "developer-card",
  "name": "Developer Card",
  "tagline": "Minimal developer availability card with copyable email and status banner",
  "description": "A compact profile availability card featuring role and time header, illustrated portrait, live availability indicator, Hire Me CTA, one-click email copy, and a tucked green status drawer.",
  "category": "Motion",
  "badges": [
    "Profile",
    "Interactive",
    "Framer Motion"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/developer-card",
  "installPromptHash": "969d364443f18a55a514e056313601f90dd389de034eccd501d3496a5982a325",
  "features": [
    "Tucked bottom creativity status tab with spring hover feedback",
    "One-click Copy Email action with clipboard integration and instant feedback",
    "Optional live local clock synchronization or fixed display time",
    "Crisp illustrated SVG portrait with optional custom avatarUrl image override",
    "Supports dark, light, and auto theme variants with Geist typography and reduced-motion safety"
  ],
  "props": [
    {
      "name": "role",
      "type": "string",
      "default": "\"Developer\"",
      "description": "Role title shown at the top-left of the card."
    },
    {
      "name": "name",
      "type": "string",
      "default": "\"Suraj Maurya\"",
      "description": "Display name beside the avatar."
    },
    {
      "name": "organization",
      "type": "string",
      "description": "Optional organization appended as \"Name @ Organization\"."
    },
    {
      "name": "statusText",
      "type": "string",
      "default": "\"Available for Work\"",
      "description": "Status text shown beside the availability dot."
    },
    {
      "name": "available",
      "type": "boolean",
      "default": "true",
      "description": "Controls availability dot color (green when true, amber when false)."
    },
    {
      "name": "time",
      "type": "string",
      "default": "\"9:41pm\"",
      "description": "Clock label displayed top-right."
    },
    {
      "name": "liveClock",
      "type": "boolean",
      "default": "false",
      "description": "Syncs top-right time with the viewer clock after mount."
    },
    {
      "name": "email",
      "type": "string",
      "default": "\"suraj@easyui.site\"",
      "description": "Email copied when pressing Copy Email."
    },
    {
      "name": "hireHref",
      "type": "string",
      "description": "Optional URL turning Hire Me into an anchor link."
    },
    {
      "name": "bannerText",
      "type": "string",
      "default": "\"Currently High On Creativity\"",
      "description": "Caption rendered inside the tucked green bottom banner."
    },
    {
      "name": "showBanner",
      "type": "boolean",
      "default": "true",
      "description": "Toggle visibility of the bottom green status drawer."
    },
    {
      "name": "theme",
      "type": "\"dark\" | \"light\" | \"auto\"",
      "default": "\"dark\"",
      "description": "Card surface theme mode."
    }
  ],
  "accessibility": [
    "Native button and anchor controls with clear accessible labels for email copying.",
    "Honors prefers-reduced-motion by disabling spring tap and hover transitions.",
    "Preserves keyboard focus visibility without mouse-click focus outlines."
  ],
  "createdAt": "2026-12-17",
  "usageCode": "import { DeveloperCard } from \"@/components/ui/developer-card\";\n\nexport function PortfolioHireCard() {\n  return (\n    <DeveloperCard\n      role=\"Developer\"\n      name=\"Suraj Maurya\"\n      email=\"suraj@easyui.site\"\n      hireHref=\"mailto:suraj@easyui.site\"\n    />\n  );\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/DeveloperCard.tsx",
      "type": "registry:ui",
      "target": "components/ui/developer-card.tsx"
    }
  ]
};

export default component;
