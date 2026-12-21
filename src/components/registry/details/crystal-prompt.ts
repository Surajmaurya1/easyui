// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "crystal-prompt",
  "name": "Crystal Prompt",
  "tagline": "AI voice & prompt composer with hover-following bottom crystals",
  "description": "An AI voice and text prompt composer featuring an edge-to-edge bottom lattice of pixel-crystals that rise and follow pointer hover, with an auto-growing textarea, attachments, model selector, and light/dark UI.",
  "category": "Forms",
  "badges": [
    "AI",
    "Canvas",
    "Hover",
    "Attachments",
    "Light & Dark"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/crystal-prompt",
  "installPromptHash": "55a8e2dc266db041878692eefa8bfedb46f40a8ab77dabfaa864be5b4481eef4",
  "features": [
    "Edge-to-edge bottom crystal lattice rendered on HTML5 Canvas that rises and tracks cursor hover with velocity-aware damping",
    "Auto-growing multi-line textarea with Enter-to-send, Shift+Enter newline, Cmd/Ctrl+Enter send, and IME composition safety",
    "Built-in file attachment picker (+), drag-and-drop overlay, clipboard paste support, and removable file chips",
    "Accessible keyboard-navigable AI model selector listbox that flips cleanly without clipping inside the rounded shell",
    "Automatic light and dark theme adaptation tuning surface contrast, frosted controls, and jewel vs. luminous crystal palettes",
    "Voice listening toggle, streaming Stop morph, viewport-aware IntersectionObserver pause, and prefers-reduced-motion fallback"
  ],
  "props": [
    {
      "name": "value",
      "type": "string",
      "default": "undefined",
      "description": "Controlled prompt text value. Omit for uncontrolled mode."
    },
    {
      "name": "defaultValue",
      "type": "string",
      "default": "\"\"",
      "description": "Initial text value when uncontrolled."
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "default": "undefined",
      "description": "Fired whenever the prompt text changes."
    },
    {
      "name": "onSubmit",
      "type": "(payload: CrystalPromptSubmit) => void | Promise<void>",
      "default": "undefined",
      "description": "Fired with { text, files, model } on Enter or send click."
    },
    {
      "name": "streaming",
      "type": "boolean",
      "default": "false",
      "description": "Morphs the send control into a stop button while streaming."
    },
    {
      "name": "onStop",
      "type": "() => void",
      "default": "undefined",
      "description": "Fired when clicking Stop or pressing Escape while streaming."
    },
    {
      "name": "listening",
      "type": "boolean",
      "default": "undefined",
      "description": "Controlled voice listening state."
    },
    {
      "name": "defaultListening",
      "type": "boolean",
      "default": "true",
      "description": "Initial listening state when uncontrolled."
    },
    {
      "name": "onListeningChange",
      "type": "(listening: boolean) => void",
      "default": "undefined",
      "description": "Fired when the microphone toggle changes listening state."
    },
    {
      "name": "listeningPlaceholder",
      "type": "string",
      "default": "\"Listening...\"",
      "description": "Placeholder displayed while listening is active."
    },
    {
      "name": "placeholder",
      "type": "string",
      "default": "\"Ask anything...\"",
      "description": "Placeholder displayed when listening is paused."
    },
    {
      "name": "models",
      "type": "CrystalPromptModel[]",
      "default": "DEFAULT_MODELS",
      "description": "Models rendered in the toolbar selector. Pass [] to hide."
    },
    {
      "name": "model",
      "type": "string",
      "default": "undefined",
      "description": "Controlled active model ID."
    },
    {
      "name": "defaultModel",
      "type": "string",
      "default": "undefined",
      "description": "Initial model ID when uncontrolled."
    },
    {
      "name": "onModelChange",
      "type": "(id: string) => void",
      "default": "undefined",
      "description": "Fired when the selected model changes."
    },
    {
      "name": "allowAttachments",
      "type": "boolean",
      "default": "true",
      "description": "Enables the + file picker, drag-and-drop, and paste attachments."
    },
    {
      "name": "maxFiles",
      "type": "number",
      "default": "5",
      "description": "Maximum number of attached files allowed at once."
    },
    {
      "name": "maxFileSizeMB",
      "type": "number",
      "default": "10",
      "description": "Maximum size per attachment in megabytes."
    },
    {
      "name": "accept",
      "type": "string",
      "default": "undefined",
      "description": "Accepted file types matching the HTML input accept attribute."
    },
    {
      "name": "actions",
      "type": "ReactNode",
      "default": "undefined",
      "description": "Extra option buttons placed cleanly in the left toolbar."
    },
    {
      "name": "onAdd",
      "type": "() => void",
      "default": "undefined",
      "description": "Custom click handler for + (overrides the built-in file picker when provided)."
    },
    {
      "name": "onDismiss",
      "type": "() => void",
      "default": "undefined",
      "description": "Callback fired when clicking the close button with empty input and no files."
    },
    {
      "name": "palette",
      "type": "\"prism\" | \"ocean\" | \"sunset\" | \"mono\" | string[]",
      "default": "\"prism\"",
      "description": "Spectrum preset or custom hex array for the crystal wave."
    },
    {
      "name": "crystalIntensity",
      "type": "number",
      "default": "1",
      "description": "Crystal brightness and density multiplier from 0.2 to 2."
    },
    {
      "name": "crystalHeight",
      "type": "number",
      "default": "26",
      "description": "Base resting height of the bottom crystal wave in pixels."
    },
    {
      "name": "followHover",
      "type": "boolean",
      "default": "true",
      "description": "Enables the bottom crystals to rise and track the pointer on hover."
    },
    {
      "name": "theme",
      "type": "\"auto\" | \"light\" | \"dark\"",
      "default": "\"auto\"",
      "description": "Surface and crystal palette mode synced with Tailwind dark class or forced explicitly."
    },
    {
      "name": "paused",
      "type": "boolean",
      "default": "false",
      "description": "Pauses the canvas animation loop when true."
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "Disables the input field and all action buttons."
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Optional Tailwind classes merged onto the outer container."
    }
  ],
  "accessibility": [
    "Uses native <textarea>, <button type=\"button\">, and an accessible role=\"listbox\" model picker with arrow/Home/End/Escape navigation.",
    "Microphone toggle exposes aria-pressed state and validation alerts use role=\"alert\" with aria-live.",
    "Canvas crystal layer is marked aria-hidden=\"true\" and pointer-events-none so it never interferes with interaction or assistive tech.",
    "Honors prefers-reduced-motion by freezing continuous wave motion while keeping a calm static crystal field."
  ],
  "createdAt": "2026-12-18",
  "usageCode": "import { CrystalPrompt, type CrystalPromptSubmit } from \"@/components/ui/crystal-prompt\";\n\nexport function Demo() {\n  const handleSubmit = ({ text, files, model }: CrystalPromptSubmit) => {\n    console.log(\"Submitted:\", { text, files: files.map((f) => f.name), model: model?.id });\n  };\n\n  return (\n    <CrystalPrompt\n      onSubmit={handleSubmit}\n      placeholder=\"Ask anything...\"\n    />\n  );\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/CrystalPrompt.tsx",
      "type": "registry:ui",
      "target": "components/ui/crystal-prompt.tsx"
    }
  ]
};

export default component;
