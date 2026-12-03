// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { EasyComponentMeta } from '../../../types/component';

const component: EasyComponentMeta = {
  "id": "schedule-planner",
  "name": "Schedule Planner",
  "tagline": "Interactive calendar scheduler with drag-and-drop time blocks & agenda",
  "description": "A responsive, interactive calendar task scheduler with Day, Week, and Month views, drag-and-drop time blocks, reorderable agenda list, and weekly task overview.",
  "category": "Motion",
  "badges": [
    "Motion",
    "Tailwind",
    "Interactive"
  ],
  "cliCommand": "npx shadcn@latest add Surajmaurya1/easyui/schedule-planner",
  "installPromptHash": "d0f9baa55e17e95ccbbaddb2b498cf88bc23581bc24a95cfa9e4ac8d9620ea23",
  "features": [
    "Day, Week, and Month views with animated spring tab transitions",
    "Drag-and-drop event repositioning and bottom-edge duration resizing",
    "Reorderable daily agenda panel that automatically swaps task time slots",
    "Weekly tasks overview with a segmented striped progress bar",
    "Built-in task composer modal with color swatches and adaptive light/dark theme"
  ],
  "props": [
    {
      "name": "tasks",
      "type": "ScheduleTask[]",
      "default": "undefined",
      "description": "Controlled array of scheduled tasks"
    },
    {
      "name": "defaultTasks",
      "type": "ScheduleTask[]",
      "default": "DEFAULT_SCHEDULE_TASKS",
      "description": "Initial tasks rendered when used in uncontrolled mode"
    },
    {
      "name": "onTasksChange",
      "type": "(tasks: ScheduleTask[]) => void",
      "default": "undefined",
      "description": "Callback fired when tasks are added, moved, resized, reordered, or deleted"
    },
    {
      "name": "initialDate",
      "type": "string",
      "default": "'2026-11-22'",
      "description": "Initial anchor date in YYYY-MM-DD format"
    },
    {
      "name": "initialView",
      "type": "'day' | 'week' | 'month'",
      "default": "'week'",
      "description": "Default calendar view mode"
    },
    {
      "name": "syncLabel",
      "type": "string",
      "default": "'Synced'",
      "description": "Optional status badge text shown next to the subtitle"
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Optional custom Tailwind styling"
    }
  ],
  "accessibility": [
    "Respects prefers-reduced-motion media query",
    "Semantic tablist roles and aria-selected states for view switching",
    "Accessible button labels for task completion, reordering, and navigation"
  ],
  "createdAt": "2026-11-29T07:41:12.926Z",
  "usageCode": "import { SchedulePlanner } from \"@/components/ui/schedule-planner\";\n\nexport function Demo() {\n  return (\n    <SchedulePlanner\n      initialDate=\"2026-11-22\"\n      initialView=\"week\"\n    />\n  );\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/SchedulePlanner.tsx",
      "type": "registry:ui",
      "target": "components/ui/schedule-planner.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    },
    {
      "path": "src/lib/motion-tokens.ts",
      "type": "registry:lib",
      "target": "lib/motion-tokens.ts"
    }
  ]
};

export default component;
