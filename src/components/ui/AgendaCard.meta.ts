import type { EasyUIComponentMeta } from '../../types/component';

const meta: EasyUIComponentMeta = {
  title: 'Agenda Card',
  description:
    'A compact calendar and upcoming-events widget featuring a glowing date hero tile, color-coded schedule bars, a blue-glow quick-add button, inline event creation and details, mobile-safe two-column layout, and light/dark theme support.',
  category: 'Feedback',
  tagline: 'Glowing date hero widget with interactive upcoming events list',
  badges: ['Calendar', 'Widget', 'Interactive', 'Mobile Friendly', 'Light & Dark'],
  createdAt: '2026-12-21',
  features: [
    'Luminous date hero tile with a customizable bottom horizon glow derived from glowColor',
    'Preserves the compact side-by-side widget layout cleanly on both mobile screens (320px+) and desktop',
    'Click the date tile to view all scheduled events, or tap any event row for inline details, completion toggle, and removal',
    'Floating blue-glow + button opens an inline quick-add event form with start/end times and color bar swatches',
    'Supports controlled or uncontrolled events arrays plus full light and dark theme compatibility',
    'Honors prefers-reduced-motion across all view transitions and button interactions',
  ],
  props: [
    { name: 'dateLabel', type: 'string', default: '"Oct 30"', description: 'Large date heading displayed in the hero tile.' },
    { name: 'weekdayLabel', type: 'string', default: '"Thursday"', description: 'Weekday text shown above the event count.' },
    { name: 'upcomingLabel', type: 'string', default: '"UPCOMING"', description: 'Uppercase eyebrow heading above the event list.' },
    { name: 'eventCountLabel', type: 'string', default: 'dynamic', description: 'Optional override for the computed event count string.' },
    { name: 'events', type: 'AgendaEvent[]', default: 'undefined', description: 'Controlled list of agenda events.' },
    { name: 'defaultEvents', type: 'AgendaEvent[]', default: 'DEFAULT_EVENTS', description: 'Initial events list when uncontrolled (6 events; top 3 shown).' },
    { name: 'onEventsChange', type: '(events: AgendaEvent[]) => void', default: 'undefined', description: 'Fired whenever an event is added, toggled, or deleted.' },
    { name: 'onAddEvent', type: '(event: AgendaEvent) => void', default: 'undefined', description: 'Fired when a new event is submitted via the quick-add form.' },
    { name: 'onDeleteEvent', type: '(eventId: string) => void', default: 'undefined', description: 'Fired when an event is removed from the detail panel.' },
    { name: 'onToggleComplete', type: '(eventId: string, completed: boolean) => void', default: 'undefined', description: 'Fired when toggling an event between upcoming and done.' },
    { name: 'onEventClick', type: '(event: AgendaEvent) => void', default: 'undefined', description: 'Fired when selecting an event row.' },
    { name: 'onAddClick', type: '() => void', default: 'undefined', description: 'Optional handler overriding the built-in quick-add view.' },
    { name: 'maxVisibleEvents', type: 'number', default: '3', description: 'Maximum upcoming events shown in compact widget mode.' },
    { name: 'glowColor', type: 'string', default: '"#2563EB"', description: 'Hex accent color driving the bottom horizon glow inside the date tile.' },
    { name: 'showAddButton', type: 'boolean', default: 'true', description: 'Toggle visibility of the floating blue-glow + button.' },
    { name: 'allowDelete', type: 'boolean', default: 'true', description: 'Allow removing events from the inline detail view.' },
    { name: 'theme', type: '"auto" | "light" | "dark"', default: '"auto"', description: 'Theme mode synced with Tailwind dark class or forced explicitly.' },
    { name: 'className', type: 'string', default: 'undefined', description: 'Optional Tailwind classes merged onto the outer widget card.' },
  ],
  accessibility: [
    'All event rows, hero date tile, and add/back/close actions use native <button> elements with descriptive aria-labels.',
    'Inline add form provides explicit aria-labels on title, start time, end time, color swatches, and role="alert" validation feedback.',
    'Supports Escape key dismissal from the all-events, detail, and quick-add subviews.',
    'Uses neutral focus-visible rings instead of harsh browser outlines and honors prefers-reduced-motion.',
  ],
  usageCode: `import { AgendaCard, type AgendaEvent } from "@/components/ui/agenda-card";

export function Demo() {
  const handleAdd = (event: AgendaEvent) => {
    console.log("Added event:", event.title, event.startTime);
  };

  return (
    <AgendaCard
      dateLabel="Oct 30"
      weekdayLabel="Thursday"
      glowColor="#2563EB"
      onAddEvent={handleAdd}
    />
  );
}`,
};

export default meta;
