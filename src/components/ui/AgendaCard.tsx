'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Clock, MapPin, Plus, Trash2, X } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  AgendaCard — compact calendar & upcoming-events widget with a glowing     */
/*  date hero tile, color-coded event bars, iridescent add button, inline     */
/*  event creation/details, mobile-safe 2-column layout, and light/dark UI.   */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export type AgendaCardTheme = 'auto' | 'light' | 'dark';

export interface AgendaEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  /** Hex color for the vertical indicator bar on the left of the event. */
  color?: string;
  location?: string;
  notes?: string;
  completed?: boolean;
}

export interface AgendaCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Large date label shown at top-left of the hero tile. Default: `"Oct 30"`. */
  dateLabel?: string;
  /** Weekday label shown at bottom-left of the hero tile. Default: `"Thursday"`. */
  weekdayLabel?: string;
  /** Eyebrow heading above the upcoming events list. Default: `"UPCOMING"`. */
  upcomingLabel?: string;
  /** Override the event count text; defaults to dynamic active event count. */
  eventCountLabel?: string;

  /** Controlled list of agenda events. */
  events?: AgendaEvent[];
  /** Uncontrolled initial list of agenda events (defaults to 6 sample events, top 3 shown). */
  defaultEvents?: AgendaEvent[];
  /** Fired whenever the internal events list changes (add, toggle, delete). */
  onEventsChange?: (events: AgendaEvent[]) => void;
  /** Fired when a new event is added via the inline quick-add form. */
  onAddEvent?: (event: AgendaEvent) => void;
  /** Fired when an event is removed from the detail panel. */
  onDeleteEvent?: (eventId: string) => void;
  /** Fired when an event is marked completed or active. */
  onToggleComplete?: (eventId: string, completed: boolean) => void;
  /** Fired when an event row is clicked (inline detail view still opens unless `preventDefault` isn't used). */
  onEventClick?: (event: AgendaEvent) => void;
  /** Optional override when clicking `+` instead of opening the built-in quick-add form. */
  onAddClick?: () => void;

  /** Maximum number of upcoming rows shown in the default compact view. Default: `3`. */
  maxVisibleEvents?: number;
  /** Base accent hex color driving the glowing horizon inside the date hero tile. Default: `"#3B82F6"`. */
  glowColor?: string;
  /** Show the floating bottom-right `+` button. Default: `true`. */
  showAddButton?: boolean;
  /** Allow deleting events from the inline detail view. Default: `true`. */
  allowDelete?: boolean;
  /** Surface theme: `"auto"` (follows Tailwind `.dark`), `"light"`, or `"dark"`. Default: `"auto"`. */
  theme?: AgendaCardTheme;
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const COLOR_SWATCHES = ['#3B82F6', '#9333EA', '#06B6D4', '#10B981', '#F59E0B', '#F43F5E'] as const;

const DEFAULT_EVENTS: AgendaEvent[] = [
  {
    id: 'daily-meeting',
    title: 'Daily Meeting',
    startTime: '10:00',
    endTime: '10:30',
    color: '#2F6BFF',
    location: 'Studio Room B',
    notes: 'Sync on sprint priorities, design QA, and release blockers.',
  },
  {
    id: 'focus-time',
    title: 'Focus Time',
    startTime: '11:00',
    endTime: '13:00',
    color: '#9333EA',
    notes: 'Deep work block for shipping component polish.',
  },
  {
    id: 'ui-demo',
    title: 'UI Demo',
    startTime: '13:30',
    endTime: '14:00',
    color: '#06B6D4',
    location: 'Main Call',
    notes: 'Walk through the latest interactions with the product team.',
  },
  {
    id: 'design-review',
    title: 'Design Review',
    startTime: '15:00',
    endTime: '15:45',
    color: '#10B981',
    location: 'Figma Live',
    notes: 'Review mobile spacing and light/dark contrast tokens.',
  },
  {
    id: 'api-handoff',
    title: 'API Handoff',
    startTime: '16:15',
    endTime: '16:45',
    color: '#F59E0B',
    location: 'Engineering Sync',
  },
  {
    id: 'wrap-up',
    title: 'Weekly Wrap-up',
    startTime: '17:30',
    endTime: '18:00',
    color: '#F43F5E',
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [59, 130, 246];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function sortByStartTime(list: AgendaEvent[]): AgendaEvent[] {
  return [...list].sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export const AgendaCard: React.FC<AgendaCardProps> = ({
  dateLabel = 'Oct 30',
  weekdayLabel = 'Thursday',
  upcomingLabel = 'UPCOMING',
  eventCountLabel,
  events,
  defaultEvents = DEFAULT_EVENTS,
  onEventsChange,
  onAddEvent,
  onDeleteEvent,
  onToggleComplete,
  onEventClick,
  onAddClick,
  maxVisibleEvents = 3,
  glowColor = '#2563EB',
  showAddButton = true,
  allowDelete = true,
  theme = 'auto',
  className,
  style,
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);

  const isControlled = events !== undefined;
  const [internalEvents, setInternalEvents] = useState<AgendaEvent[]>(() =>
    sortByStartTime(defaultEvents),
  );
  const activeEvents = useMemo(
    () => (isControlled ? events : internalEvents),
    [isControlled, events, internalEvents],
  );

  // Panel mode: compact default widget, all events, add form, or event detail
  const [view, setView] = useState<'widget' | 'all' | 'add' | 'detail'>('widget');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Quick-add form state
  const [draftTitle, setDraftTitle] = useState('');
  const [draftStart, setDraftStart] = useState('14:30');
  const [draftEnd, setDraftEnd] = useState('15:00');
  const [draftColor, setDraftColor] = useState<string>(COLOR_SWATCHES[0]);
  const [draftError, setDraftError] = useState<string | null>(null);

  const [detectedDark, setDetectedDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  useEffect(() => {
    if (theme !== 'auto' || typeof document === 'undefined') return;
    const checkTheme = () => {
      const rootDark = document.documentElement.classList.contains('dark');
      const ancestorDark = Boolean(containerRef.current?.closest('.dark'));
      setDetectedDark(rootDark || ancestorDark);
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, [theme]);

  // Close overlays with Escape
  useEffect(() => {
    if (view === 'widget') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setView('widget');
        setSelectedEventId(null);
        setDraftError(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view]);

  const isDark = theme === 'dark' ? true : theme === 'light' ? false : detectedDark;

  const commitEvents = (next: AgendaEvent[]) => {
    const sorted = sortByStartTime(next);
    if (!isControlled) setInternalEvents(sorted);
    onEventsChange?.(sorted);
  };

  const handleOpenAdd = () => {
    if (onAddClick) {
      onAddClick();
      return;
    }
    setDraftError(null);
    setView('add');
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim();
    if (!cleanTitle) {
      setDraftError('Enter an event title.');
      return;
    }
    if (!draftStart || !draftEnd || draftEnd <= draftStart) {
      setDraftError('End time must be after start time.');
      return;
    }
    const newEvent: AgendaEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      startTime: draftStart,
      endTime: draftEnd,
      color: draftColor,
    };
    commitEvents([...activeEvents, newEvent]);
    onAddEvent?.(newEvent);
    setDraftTitle('');
    setDraftError(null);
    setView('widget');
  };

  const handleDeleteEvent = (id: string) => {
    commitEvents(activeEvents.filter((item) => item.id !== id));
    onDeleteEvent?.(id);
    setSelectedEventId(null);
    setView('widget');
  };

  const handleToggleDone = (item: AgendaEvent) => {
    const nextDone = !item.completed;
    commitEvents(
      activeEvents.map((evt) => (evt.id === item.id ? { ...evt, completed: nextDone } : evt)),
    );
    onToggleComplete?.(item.id, nextDone);
  };

  const selectedEvent = activeEvents.find((item) => item.id === selectedEventId) ?? null;
  const visibleCount = Math.max(1, maxVisibleEvents);
  const compactEvents = useMemo(() => {
    const pending = activeEvents.filter((e) => !e.completed);
    const pool = pending.length > 0 ? pending : activeEvents;
    return pool.slice(0, visibleCount);
  }, [activeEvents, visibleCount]);

  const countText =
    eventCountLabel ?? `${activeEvents.length} ${activeEvents.length === 1 ? 'event' : 'events'}`;

  // Restrained deep-horizon gradient derived from `glowColor` (no blown-out white glare)
  const glowStyle = useMemo<React.CSSProperties>(() => {
    const rgb = hexToRgb(glowColor);
    const deep = mixRgb(rgb, [10, 14, 22], 0.62);
    const horizon = mixRgb(rgb, [219, 234, 254], 0.14);
    const top = mixRgb(rgb, [8, 10, 14], 0.92);
    return {
      background: `radial-gradient(120% 72% at 50% 105%, ${horizon} 0%, ${deep} 48%, ${top} 88%), linear-gradient(180deg, #090A0D 0%, ${top} 45%, ${deep} 82%, ${horizon} 100%)`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.09), inset 0 -10px 22px -12px rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.42)`,
    };
  }, [glowColor]);

  // Surface tokens supporting both dark and light modes seamlessly
  const cardClasses =
    theme === 'light'
      ? 'bg-white/95 border-black/[0.08] text-[#111113] shadow-[0_2px_10px_rgba(15,15,20,0.05),0_22px_50px_-24px_rgba(15,15,20,0.16)]'
      : theme === 'dark'
        ? 'bg-[#141417] border-white/[0.08] text-[#F4F4F5] shadow-[0_24px_56px_-22px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.05)]'
        : 'bg-white/95 border-black/[0.08] text-[#111113] shadow-[0_2px_10px_rgba(15,15,20,0.05),0_22px_50px_-24px_rgba(15,15,20,0.16)] dark:bg-[#141417] dark:border-white/[0.08] dark:text-[#F4F4F5] dark:shadow-[0_24px_56px_-22px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.05)]';

  const mutedClasses =
    theme === 'light'
      ? 'text-[#71717A]'
      : theme === 'dark'
        ? 'text-[#8A8A93]'
        : 'text-[#71717A] dark:text-[#8A8A93]';

  const rowHoverClasses =
    theme === 'light'
      ? 'hover:bg-black/[0.035]'
      : theme === 'dark'
        ? 'hover:bg-white/[0.05]'
        : 'hover:bg-black/[0.035] dark:hover:bg-white/[0.05]';

  const inputClasses =
    theme === 'light'
      ? 'bg-[#F4F4F5] border-black/[0.09] text-[#111113] placeholder:text-[#71717A] focus:border-black/25'
      : theme === 'dark'
        ? 'bg-[#0F0F12] border-white/[0.10] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-white/25'
        : 'bg-[#F4F4F5] border-black/[0.09] text-[#111113] placeholder:text-[#71717A] focus:border-black/25 dark:bg-[#0F0F12] dark:border-white/[0.10] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A] dark:focus:border-white/25';

  const fabInnerClasses =
    theme === 'light'
      ? 'bg-[#111113] text-white hover:bg-[#27272A]'
      : theme === 'dark'
        ? 'bg-[#141417] text-white hover:bg-[#1C1C21]'
        : 'bg-[#111113] text-white hover:bg-[#27272A] dark:bg-[#141417] dark:text-white dark:hover:bg-[#1C1C21]';

  const panelBorder =
    theme === 'light'
      ? 'border-black/[0.08]'
      : theme === 'dark'
        ? 'border-white/[0.08]'
        : 'border-black/[0.08] dark:border-white/[0.08]';

  const subSurface =
    theme === 'light'
      ? 'bg-[#F4F4F5]'
      : theme === 'dark'
        ? 'bg-[#101013]'
        : 'bg-[#F4F4F5] dark:bg-[#101013]';

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`${dateLabel} agenda`}
      className={cx(
        'relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[24px] border p-2.5 font-sans antialiased backdrop-blur-xl transition-colors duration-200 sm:rounded-[32px] sm:p-3.5',
        cardClasses,
        className,
      )}
      style={style}
      {...rest}
    >
      <AnimatePresence mode="wait" initial={false}>
        {view === 'widget' && (
          <motion.div
            key="widget"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="grid min-h-[152px] grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] gap-2.5 sm:min-h-[184px] sm:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] sm:gap-4"
          >
            {/* Left: Glowing Date Hero Tile */}
            <button
              type="button"
              onClick={() => setView('all')}
              aria-label={`${dateLabel}, ${weekdayLabel}, ${countText}. View all events`}
              className="group relative flex min-h-[148px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[18px] p-2.5 text-left text-white transition-transform duration-200 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/55 sm:min-h-[180px] sm:rounded-[24px] sm:p-3.5"
              style={glowStyle}
            >
              {/* Soft inner rim edge illumination */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-white/[0.14] sm:rounded-[24px]"
              />

              <span className="relative z-10 text-[21px] font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-[31px]">
                {dateLabel}
              </span>

              <span className="relative z-10 flex flex-col gap-0.5">
                <span className="text-[11.5px] font-medium leading-snug text-white/95 sm:text-[14px]">
                  {weekdayLabel}
                </span>
                <span className="text-[11.5px] font-semibold leading-snug text-white tabular-nums sm:text-[14px]">
                  {countText}
                </span>
              </span>
            </button>

            {/* Right: Upcoming Events List */}
            <div className="relative flex min-w-0 flex-col py-0.5 pr-0.5 sm:py-1">
              <div className="mb-1.5 flex items-center justify-between gap-2 sm:mb-2.5">
                <span
                  className={cx(
                    'truncate text-[9.5px] font-semibold uppercase tracking-[0.08em] sm:text-[11px]',
                    mutedClasses,
                  )}
                >
                  {upcomingLabel}
                </span>
              </div>

              {compactEvents.length === 0 ? (
                <p className={cx('my-auto pr-10 text-[11px] leading-relaxed sm:pr-12 sm:text-xs', mutedClasses)}>
                  No upcoming events. Tap + to add one.
                </p>
              ) : (
                <ul className="flex flex-col gap-1.5 sm:gap-2.5" aria-label="Upcoming events">
                  {compactEvents.map((event, idx) => {
                    const isLastRow = idx === compactEvents.length - 1;
                    const barColor = event.color ?? COLOR_SWATCHES[idx % COLOR_SWATCHES.length];
                    return (
                      <li key={event.id} className={cx(isLastRow && showAddButton && 'pr-10 sm:pr-12')}>
                        <button
                          type="button"
                          onClick={() => {
                            onEventClick?.(event);
                            setSelectedEventId(event.id);
                            setView('detail');
                          }}
                          className="group flex w-full cursor-pointer items-stretch gap-2 rounded-xl px-0.5 py-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 sm:gap-3 sm:px-1"
                        >
                          <span
                            aria-hidden="true"
                            className="w-[3px] shrink-0 rounded-full transition-transform duration-150 group-hover:scale-y-105"
                            style={{ backgroundColor: barColor }}
                          />
                          <span className="min-w-0 flex-1">
                            <span
                              className={cx(
                                'block truncate text-[12px] font-medium leading-tight sm:text-[14px]',
                                event.completed && 'line-through opacity-55',
                              )}
                            >
                              {event.title}
                            </span>
                            <span
                              className={cx(
                                'mt-0.5 block truncate text-[10.5px] leading-snug tabular-nums sm:text-[12px]',
                                mutedClasses,
                              )}
                            >
                              {event.startTime} - {event.endTime}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Bottom-right Blue Glow Add Button */}
              {showAddButton && (
                <motion.button
                  type="button"
                  aria-label="Add event"
                  title="Add event"
                  onClick={handleOpenAdd}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                  className="absolute bottom-0 right-0 grid h-8 w-8 cursor-pointer place-items-center rounded-full p-[1.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 sm:h-10 sm:w-10"
                  style={{
                    background: isDark
                      ? 'linear-gradient(145deg, rgba(96,165,250,0.58), rgba(37,99,235,0.38) 55%, rgba(59,130,246,0.52))'
                      : 'linear-gradient(145deg, rgba(96,165,250,0.65), rgba(37,99,235,0.45) 55%, rgba(59,130,246,0.65))',
                    boxShadow: isDark
                      ? '0 0 12px -4px rgba(59,130,246,0.38), 0 6px 16px rgba(0,0,0,0.42)'
                      : '0 0 12px -4px rgba(59,130,246,0.28), 0 6px 16px rgba(15,15,20,0.14)',
                  }}
                >
                  <span
                    className={cx(
                      'grid h-full w-full place-items-center rounded-full transition-colors duration-150',
                      fabInnerClasses,
                    )}
                  >
                    <Plus className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}

        {view === 'all' && (
          <motion.div
            key="all"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="flex min-h-[152px] flex-col p-1 sm:min-h-[184px] sm:p-1.5"
          >
            <div className={cx('flex items-center justify-between gap-2 border-b pb-2.5', panelBorder)}>
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="Back to widget"
                  onClick={() => setView('widget')}
                  className={cx(
                    'grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                    rowHoverClasses,
                  )}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="truncate text-sm font-semibold">
                  {dateLabel} · {countText}
                </span>
              </div>
              {showAddButton && (
                <button
                  type="button"
                  aria-label="Add event"
                  onClick={handleOpenAdd}
                  className={cx(
                    'grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                    rowHoverClasses,
                  )}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <ul className="mt-2 flex max-h-[120px] flex-col gap-1.5 overflow-y-auto pr-1 sm:max-h-[138px]">
              {activeEvents.map((event, idx) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onEventClick?.(event);
                      setSelectedEventId(event.id);
                      setView('detail');
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-6 w-[3px] shrink-0 rounded-full"
                        style={{ backgroundColor: event.color ?? COLOR_SWATCHES[idx % COLOR_SWATCHES.length] }}
                      />
                      <span className="min-w-0">
                        <span
                          className={cx(
                            'block truncate text-[13px] font-medium leading-tight',
                            event.completed && 'line-through opacity-55',
                          )}
                        >
                          {event.title}
                        </span>
                        <span className={cx('block text-[11px] tabular-nums', mutedClasses)}>
                          {event.startTime} - {event.endTime}
                        </span>
                      </span>
                    </span>
                    {event.completed && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {view === 'detail' && selectedEvent && (
          <motion.div
            key="detail"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="flex min-h-[152px] flex-col justify-between p-1 sm:min-h-[184px] sm:p-1.5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-8 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: selectedEvent.color ?? COLOR_SWATCHES[0] }}
                  />
                  <div className="min-w-0">
                    <h4
                      className={cx(
                        'truncate text-base font-semibold leading-tight',
                        selectedEvent.completed && 'line-through opacity-60',
                      )}
                    >
                      {selectedEvent.title}
                    </h4>
                    <p className={cx('mt-0.5 flex items-center gap-1 text-xs tabular-nums', mutedClasses)}>
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {selectedEvent.startTime} - {selectedEvent.endTime}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close event details"
                  onClick={() => setView('widget')}
                  className={cx(
                    'grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                    rowHoverClasses,
                  )}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className={cx('mt-3.5 rounded-2xl p-3 text-xs leading-relaxed', subSurface)}>
                {selectedEvent.location && (
                  <p className={cx('mb-1.5 flex items-center gap-1.5 font-medium', isDark ? 'text-neutral-200' : 'text-neutral-800')}>
                    <MapPin className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    <span className="truncate">{selectedEvent.location}</span>
                  </p>
                )}
                <p className={mutedClasses}>
                  {selectedEvent.notes ?? `Scheduled for ${dateLabel} (${weekdayLabel}).`}
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleToggleDone(selectedEvent)}
                className={cx(
                  'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                  panelBorder,
                  rowHoverClasses,
                )}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {selectedEvent.completed ? 'Mark upcoming' : 'Mark done'}
              </button>

              {allowDelete && (
                <button
                  type="button"
                  onClick={() => handleDeleteEvent(selectedEvent.id)}
                  aria-label={`Delete ${selectedEvent.title}`}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/60 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>
          </motion.div>
        )}

        {view === 'add' && (
          <motion.form
            key="add"
            onSubmit={handleCreateEvent}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="flex min-h-[152px] flex-col justify-between p-1 sm:min-h-[184px] sm:p-1.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold">New event · {dateLabel}</h4>
                <button
                  type="button"
                  aria-label="Cancel adding event"
                  onClick={() => {
                    setView('widget');
                    setDraftError(null);
                  }}
                  className={cx(
                    'grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                    rowHoverClasses,
                  )}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  autoFocus
                  value={draftTitle}
                  onChange={(e) => {
                    setDraftTitle(e.target.value);
                    if (draftError) setDraftError(null);
                  }}
                  placeholder="Event title (e.g. Coffee Chat)"
                  aria-label="Event title"
                  className={cx(
                    'h-9 w-full rounded-xl border px-3 text-xs outline-none transition-colors focus:outline-none focus-visible:outline-none sm:text-[13px]',
                    inputClasses,
                  )}
                />

                <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                  <input
                    type="time"
                    value={draftStart}
                    onChange={(e) => setDraftStart(e.target.value)}
                    aria-label="Start time"
                    className={cx(
                      'h-9 w-full min-w-0 max-w-full appearance-none rounded-xl border px-2.5 text-xs tabular-nums outline-none transition-colors focus:outline-none focus-visible:outline-none',
                      inputClasses,
                    )}
                  />
                  <input
                    type="time"
                    value={draftEnd}
                    onChange={(e) => setDraftEnd(e.target.value)}
                    aria-label="End time"
                    className={cx(
                      'h-9 w-full min-w-0 max-w-full appearance-none rounded-xl border px-2.5 text-xs tabular-nums outline-none transition-colors focus:outline-none focus-visible:outline-none',
                      inputClasses,
                    )}
                  />
                </div>

                {draftError && (
                  <p role="alert" className="text-[11px] text-rose-500">
                    {draftError}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5" role="group" aria-label="Event color">
                {COLOR_SWATCHES.map((swatch) => {
                  const selected = draftColor === swatch;
                  return (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={`Color ${swatch}`}
                      aria-pressed={selected}
                      onClick={() => setDraftColor(swatch)}
                      className={cx(
                        'h-5 w-5 cursor-pointer rounded-full transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/60',
                        selected && 'scale-110 ring-2 ring-offset-2 ring-neutral-500/50 dark:ring-white/70 dark:ring-offset-[#141417]',
                      )}
                      style={{ backgroundColor: swatch }}
                    />
                  );
                })}
              </div>

              <button
                type="submit"
                className="h-8 shrink-0 cursor-pointer rounded-full bg-[#111113] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:bg-white dark:text-[#09090B] dark:hover:bg-neutral-200 dark:focus-visible:ring-white/40"
              >
                Add
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgendaCard;
