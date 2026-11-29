import type { EasyUIComponentMeta } from '../../types/component';

const meta: EasyUIComponentMeta = {
  title: 'Schedule Planner',
  description:
    'A responsive, interactive calendar task scheduler with Day, Week, and Month views, drag-and-drop time blocks, reorderable agenda list, and weekly task overview.',
  category: 'Motion',
  tagline: 'Interactive calendar scheduler with drag-and-drop time blocks & agenda',
  badges: ['Motion', 'Tailwind', 'Interactive'],
  createdAt: '2026-11-29T07:41:12.926Z',
  features: [
    'Day, Week, and Month views with animated spring tab transitions',
    'Drag-and-drop event repositioning and bottom-edge duration resizing',
    'Reorderable daily agenda panel that automatically swaps task time slots',
    'Weekly tasks overview with a segmented striped progress bar',
    'Built-in task composer modal with color swatches and adaptive light/dark theme',
  ],
  props: [
    {
      name: 'tasks',
      type: 'ScheduleTask[]',
      default: 'undefined',
      description: 'Controlled array of scheduled tasks',
    },
    {
      name: 'defaultTasks',
      type: 'ScheduleTask[]',
      default: 'DEFAULT_SCHEDULE_TASKS',
      description: 'Initial tasks rendered when used in uncontrolled mode',
    },
    {
      name: 'onTasksChange',
      type: '(tasks: ScheduleTask[]) => void',
      default: 'undefined',
      description: 'Callback fired when tasks are added, moved, resized, reordered, or deleted',
    },
    {
      name: 'initialDate',
      type: 'string',
      default: "'2026-11-22'",
      description: 'Initial anchor date in YYYY-MM-DD format',
    },
    {
      name: 'initialView',
      type: "'day' | 'week' | 'month'",
      default: "'week'",
      description: 'Default calendar view mode',
    },
    {
      name: 'syncLabel',
      type: 'string',
      default: "'Synced'",
      description: 'Optional status badge text shown next to the subtitle',
    },
    {
      name: 'className',
      type: 'string',
      default: 'undefined',
      description: 'Optional custom Tailwind styling',
    },
  ],
  accessibility: [
    'Respects prefers-reduced-motion media query',
    'Semantic tablist roles and aria-selected states for view switching',
    'Accessible button labels for task completion, reordering, and navigation',
  ],
  usageCode: `import { SchedulePlanner } from "@/components/ui/schedule-planner";

export function Demo() {
  return (
    <SchedulePlanner
      initialDate="2026-11-22"
      initialView="week"
    />
  );
}`,
};

export default meta;