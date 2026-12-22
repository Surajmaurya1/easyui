// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "lookbook-folder",
  "name": "Lookbook Folder",
  "tagline": "Frosted lookbook folder revealing a ruled dossier page message on click",
  "description": "A frosted translucent cyan-teal lookbook dossier featuring a ribbed binder spine, silver paperclip, black metal binder clip, and peeking inner sheets. Clicking hinges the cover open to reveal a light ice-cyan ruled archival page displaying a custom prop message.",
  "category": "Motion",
  "badges": [
    "3D",
    "Minimal",
    "Framer Motion"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/lookbook-folder",
  "installPromptHash": "839f1f017f5de62b5d6e5754bde7702ae8027b199a4f56de51b170680c4aad36",
  "features": [
    "Frosted translucent cyan-teal cover with ribbed spine ridges and diagonal light sheen",
    "Metallic wire paperclip and black steel binder clip hardware details",
    "Hinges open from the left spine while preserving the ribbed cyan binder frame",
    "Light ice-cyan ruled archival page with minimal prop-driven `message` (\"Welcome to EasyUI\")",
    "Controlled or uncontrolled open state with Geist typography and reduced-motion support"
  ],
  "props": [
    {
      "name": "title",
      "type": "string",
      "default": "\"DROP 01\"",
      "description": "Drop label printed on the cover and top margin of the page."
    },
    {
      "name": "subtitle",
      "type": "string",
      "default": "\"UNISEX CLOTHING COLLECTION\"",
      "description": "Collection subtitle printed on the cover."
    },
    {
      "name": "locationLine",
      "type": "string",
      "default": "\"NEW YORK · 2026\"",
      "description": "Location and year printed below the subtitle."
    },
    {
      "name": "tagline",
      "type": "string",
      "default": "\"MADE TO MOVE FREELY\"",
      "description": "Micro footer tagline on the cover."
    },
    {
      "name": "message",
      "type": "string",
      "default": "\"Welcome to EasyUI\"",
      "description": "Message displayed on the aged ruled page when opened."
    },
    {
      "name": "signature",
      "type": "string",
      "description": "Optional subtle footer caption at the bottom of the page."
    },
    {
      "name": "children",
      "type": "ReactNode",
      "description": "Optional custom content rendered below the message."
    },
    {
      "name": "open",
      "type": "boolean",
      "description": "Controlled open state of the folder."
    },
    {
      "name": "defaultOpen",
      "type": "boolean",
      "default": "false",
      "description": "Initial open state when uncontrolled."
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "description": "Callback fired when the folder opens or closes."
    },
    {
      "name": "className",
      "type": "string",
      "description": "Optional Tailwind classes merged on the outer wrapper."
    }
  ],
  "accessibility": [
    "Closed cover exposes aria-expanded and opens cleanly via click, Enter, or Space.",
    "Inside close button provides explicit aria-label and keyboard focus visibility.",
    "Honors prefers-reduced-motion by crossfading instead of 3D perspective swinging."
  ],
  "createdAt": "2026-12-17",
  "usageCode": "import { LookbookFolder } from \"@/components/ui/lookbook-folder\";\n\nexport function WelcomeFolderDemo() {\n  return <LookbookFolder message=\"Welcome to EasyUI\" />;\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/LookbookFolder.tsx",
      "type": "registry:ui",
      "target": "components/ui/lookbook-folder.tsx"
    }
  ]
};

export default component;
