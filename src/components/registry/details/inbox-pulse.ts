// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "inbox-pulse",
  "name": "Inbox Pulse",
  "tagline": "Radial 24-hour inbox analytics with quick commands and automation switches",
  "description": "A responsive dual-panel email telemetry and command suite featuring a 24-hour radial reply clock, waiting queue, weekly saved summary, filterable command actions, and automation toggles.",
  "category": "Feedback",
  "badges": [
    "Telemetry",
    "Command Bar",
    "Framer Motion",
    "Responsive"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/inbox-pulse",
  "installPromptHash": "b6641cc3dfac8cdd09eeebbe4df35c626be71f3122fb018ab7044870355dff58",
  "features": [
    "Interactive 24-hour radial bar dial showing received volume, reply notches, peak window, and live clock needle",
    "View switcher dropdown, sortable Waiting On You queue, and 7-day Inbox Zero streak tracker",
    "Real-time filterable Catch Up command palette with keyboard navigation and shortcut hints",
    "Interactive 7-day Time Saved summary chart and controlled/uncontrolled Automation toggle switches",
    "Responsive side-by-side desktop and stacked mobile layouts with full light and dark theme support"
  ],
  "props": [
    {
      "name": "layout",
      "type": "\"split\" | \"pulse\" | \"commands\"",
      "default": "\"split\"",
      "description": "Render both companion panels side-by-side or either panel standalone."
    },
    {
      "name": "views",
      "type": "InboxPulseViewData[]",
      "default": "DEFAULT_INBOX_VIEWS",
      "description": "Switchable telemetry presets for the pulse view selector."
    },
    {
      "name": "defaultViewId",
      "type": "string",
      "description": "Initial selected view ID."
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "default": "\"Ask Postal or type /\"",
      "description": "Placeholder text for the command search input."
    },
    {
      "name": "weeklySavedValue",
      "type": "string",
      "default": "\"2h 10m\"",
      "description": "Primary saved time headline value."
    },
    {
      "name": "weeklySavedDelta",
      "type": "string",
      "default": "\"+24%\"",
      "description": "Delta badge displayed beside the weekly saved headline."
    },
    {
      "name": "weeklySavedDays",
      "type": "InboxSavedDay[]",
      "default": "DEFAULT_WEEKLY_SAVED_DAYS",
      "description": "Seven daily stacked summary bars for the weekly saved card."
    },
    {
      "name": "actions",
      "type": "InboxCommandAction[]",
      "default": "DEFAULT_INBOX_ACTIONS",
      "description": "Quick catch-up commands filtered by search."
    },
    {
      "name": "automations",
      "type": "InboxAutomationItem[]",
      "description": "Controlled automation switch items."
    },
    {
      "name": "defaultAutomations",
      "type": "InboxAutomationItem[]",
      "default": "DEFAULT_INBOX_AUTOMATIONS",
      "description": "Initial automation switch states when uncontrolled."
    },
    {
      "name": "onRunAction",
      "type": "(action: InboxCommandAction) => void",
      "description": "Callback fired when a command row is activated."
    },
    {
      "name": "onToggleAutomation",
      "type": "(id: string, enabled: boolean) => void",
      "description": "Callback fired when an automation switch is toggled."
    },
    {
      "name": "onSelectThread",
      "type": "(thread: InboxWaitingThread) => void",
      "description": "Callback fired when clicking a waiting thread row."
    },
    {
      "name": "onSelectHour",
      "type": "(metric: InboxHourMetric) => void",
      "description": "Callback fired when inspecting an hour wedge on the radial dial."
    },
    {
      "name": "className",
      "type": "string",
      "description": "Optional Tailwind classes for the outer container."
    }
  ],
  "accessibility": [
    "Radial clock exposes role=\"img\" and supports Left/Right arrow keys to step hour-by-hour plus Escape to clear.",
    "Command list supports ArrowUp, ArrowDown, Enter execution, and Escape clearing.",
    "All automation toggles use native button role=\"switch\" with aria-checked and associated labels.",
    "Honors prefers-reduced-motion by disabling spring and bar fill transitions."
  ],
  "createdAt": "2026-12-17",
  "usageCode": "import { InboxPulse } from \"@/components/ui/inbox-pulse\";\n\nexport function EmailWorkspaceDemo() {\n  return (\n    <div className=\"mx-auto w-full max-w-3xl\">\n      <InboxPulse\n        onRunAction={(action) => console.log(\"Run:\", action.label)}\n        onToggleAutomation={(id, enabled) => console.log(id, enabled)}\n      />\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/InboxPulse.tsx",
      "type": "registry:ui",
      "target": "components/ui/inbox-pulse.tsx"
    }
  ]
};

export default component;
