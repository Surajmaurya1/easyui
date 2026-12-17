'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  AlarmClock,
  Archive,
  Calendar,
  ChevronDown,
  ChevronRight,
  Flame,
  Pencil,
  Search,
  Sparkles,
  TextAlignStart,
  X,
  Zap,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  InboxPulse — radial 24-hour inbox telemetry + command & automation suite. */
/*  Supports split dual-panel layout, standalone pulse or command panel, full */
/*  light + dark themes, responsive stacking across devices, and keyboard nav. */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export interface InboxHourMetric {
  /** Hour index `0..23`. */
  hour: number;
  received: number;
  replied: number;
}

export interface InboxWaitingThread {
  id: string;
  sender: string;
  /** Elapsed wait time in hours (e.g. `4.2`). */
  waitHours: number;
  subject?: string;
}

export interface InboxPulseViewData {
  id: string;
  label: string;
  avgReply: string;
  deltaLabel: string;
  deltaPositive?: boolean;
  peakLabel: string;
  nowHour: number;
  hours: InboxHourMetric[];
  waitingThreads: InboxWaitingThread[];
  streakDays: number;
}

export interface InboxSavedDay {
  id: string;
  /** Single-letter day label (`M`, `T`, `W`, `T`, `F`, `S`, `S`). */
  day: string;
  /** Full day name shown on selection/hover. */
  fullDay: string;
  minutesSaved: number;
  /** Split ratio (0..1) between automated vs assisted minutes for the stacked cap. */
  assistedRatio?: number;
}

export interface InboxCommandAction {
  id: string;
  label: string;
  icon?: 'summary' | 'zap' | 'draft' | 'calendar' | 'sparkles';
  shortcut?: string;
  badgeCount?: number;
}

export interface InboxAutomationItem {
  id: string;
  title: string;
  subtitle: string;
  icon?: 'archive' | 'alarm';
  enabled: boolean;
}

export interface InboxPulseProps {
  /** Display layout mode: split side-by-side cards, pulse only, or commands only. Default: `"split"`. */
  layout?: 'split' | 'pulse' | 'commands';
  /** Selectable workspace views shown in the pulse header dropdown. */
  views?: InboxPulseViewData[];
  /** Initial active view ID. */
  defaultViewId?: string;
  /** Search placeholder inside the command card. Default: `"Ask Postal or type /"`. */
  searchPlaceholder?: string;
  /** Weekly saved summary value. Default: `"2h 10m"`. */
  weeklySavedValue?: string;
  /** Weekly saved delta percentage label. Default: `"+24%"`. */
  weeklySavedDelta?: string;
  /** Seven daily saved bars rendered inside the command card. */
  weeklySavedDays?: InboxSavedDay[];
  /** Quick catch-up commands rendered inside the command card. */
  actions?: InboxCommandAction[];
  /** Controlled automation switches; omit to manage toggles internally from `defaultAutomations`. */
  automations?: InboxAutomationItem[];
  /** Uncontrolled initial automation items. */
  defaultAutomations?: InboxAutomationItem[];
  /** Callback when a command action is triggered. */
  onRunAction?: (action: InboxCommandAction) => void;
  /** Callback when an automation toggle changes. */
  onToggleAutomation?: (id: string, enabled: boolean) => void;
  /** Callback when a waiting thread row is clicked. */
  onSelectThread?: (thread: InboxWaitingThread) => void;
  /** Callback when an hour wedge on the radial clock is selected. */
  onSelectHour?: (metric: InboxHourMetric) => void;
  /** Callback when the search query changes. */
  onQueryChange?: (query: string) => void;
  /** Callback when the top-right dismiss button is pressed. */
  onClose?: () => void;
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const DEFAULT_HOURS_PRIMARY: InboxHourMetric[] = [
  { hour: 0, received: 1, replied: 1 },
  { hour: 1, received: 0, replied: 0 },
  { hour: 2, received: 0, replied: 0 },
  { hour: 3, received: 0, replied: 0 },
  { hour: 4, received: 0, replied: 0 },
  { hour: 5, received: 2, replied: 1 },
  { hour: 6, received: 4, replied: 3 },
  { hour: 7, received: 7, replied: 5 },
  { hour: 8, received: 10, replied: 7 },
  { hour: 9, received: 12, replied: 9 },
  { hour: 10, received: 15, replied: 11 },
  { hour: 11, received: 16, replied: 11 },
  { hour: 12, received: 13, replied: 9 },
  { hour: 13, received: 12, replied: 8 },
  { hour: 14, received: 11, replied: 7 },
  { hour: 15, received: 7, replied: 5 },
  { hour: 16, received: 4, replied: 3 },
  { hour: 17, received: 2, replied: 2 },
  { hour: 18, received: 1, replied: 1 },
  { hour: 19, received: 1, replied: 1 },
  { hour: 20, received: 0, replied: 0 },
  { hour: 21, received: 0, replied: 0 },
  { hour: 22, received: 0, replied: 0 },
  { hour: 23, received: 0, replied: 0 },
];

const DEFAULT_HOURS_TEAM: InboxHourMetric[] = DEFAULT_HOURS_PRIMARY.map((entry) => ({
  hour: entry.hour,
  received: entry.hour >= 8 && entry.hour <= 17 ? Math.max(2, Math.round(entry.received * 0.85)) : entry.received,
  replied: entry.hour >= 8 && entry.hour <= 17 ? Math.max(1, Math.round(entry.replied * 0.9)) : entry.replied,
}));

export const DEFAULT_INBOX_VIEWS: InboxPulseViewData[] = [
  {
    id: 'inbox-pulse',
    label: 'Inbox pulse',
    avgReply: '1h 40m',
    deltaLabel: '-12%',
    deltaPositive: true,
    peakLabel: '10-11',
    nowHour: 14.5,
    hours: DEFAULT_HOURS_PRIMARY,
    waitingThreads: [
      { id: 'dana', sender: 'Dana Lee', waitHours: 4.2, subject: 'Q4 enterprise renewal pricing' },
      { id: 'ines', sender: 'Ines Park', waitHours: 2.6, subject: 'Design systems review notes' },
      { id: 'rui', sender: 'Rui Ortega', waitHours: 1.1, subject: 'API webhook staging key' },
    ],
    streakDays: 6,
  },
  {
    id: 'support-triage',
    label: 'Priority triage',
    avgReply: '52m',
    deltaLabel: '-19%',
    deltaPositive: true,
    peakLabel: '09-10',
    nowHour: 14.5,
    hours: DEFAULT_HOURS_TEAM,
    waitingThreads: [
      { id: 'maya', sender: 'Maya Chen', waitHours: 3.1, subject: 'SSO SAML certificate rotation' },
      { id: 'leo', sender: 'Leo Vance', waitHours: 1.8, subject: 'Workspace seat transfer' },
      { id: 'nora', sender: 'Nora Patel', waitHours: 0.7, subject: 'SOC2 report download link' },
    ],
    streakDays: 6,
  },
];

export const DEFAULT_WEEKLY_SAVED_DAYS: InboxSavedDay[] = [
  { id: 'mon', day: 'M', fullDay: 'Monday', minutesSaved: 16, assistedRatio: 0.45 },
  { id: 'tue', day: 'T', fullDay: 'Tuesday', minutesSaved: 21, assistedRatio: 0.48 },
  { id: 'wed', day: 'W', fullDay: 'Wednesday', minutesSaved: 26, assistedRatio: 0.38 },
  { id: 'thu', day: 'T', fullDay: 'Thursday', minutesSaved: 19, assistedRatio: 0.5 },
  { id: 'fri', day: 'F', fullDay: 'Friday', minutesSaved: 36, assistedRatio: 0.46 },
  { id: 'sat', day: 'S', fullDay: 'Saturday', minutesSaved: 8, assistedRatio: 0.5 },
  { id: 'sun', day: 'S', fullDay: 'Sunday', minutesSaved: 4, assistedRatio: 0.5 },
];

export const DEFAULT_INBOX_ACTIONS: InboxCommandAction[] = [
  { id: 'summarize', label: 'Summarize thread', icon: 'summary', shortcut: '⌘S' },
  { id: 'catch-up', label: 'Catch me up', icon: 'zap', badgeCount: 1 },
  { id: 'draft', label: 'Draft a response', icon: 'draft', shortcut: '⌘R' },
  { id: 'meeting', label: 'Find a meeting time', icon: 'calendar', shortcut: '⌘M' },
];

export const DEFAULT_INBOX_AUTOMATIONS: InboxAutomationItem[] = [
  {
    id: 'archive-newsletters',
    title: 'Archive newsletters',
    subtitle: '214 ARCHIVED THIS WEEK',
    icon: 'archive',
    enabled: true,
  },
  {
    id: 'snooze-until-reply',
    title: 'Snooze until reply',
    subtitle: '3 THREADS WAITING',
    icon: 'alarm',
    enabled: false,
  },
];

function polarToCartesian(cxPos: number, cyPos: number, radius: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cxPos + radius * Math.cos(rad), cyPos + radius * Math.sin(rad)];
}

function buildWedgePath(
  cxPos: number,
  cyPos: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const [sxOuter, syOuter] = polarToCartesian(cxPos, cyPos, outerR, startDeg);
  const [exOuter, eyOuter] = polarToCartesian(cxPos, cyPos, outerR, endDeg);
  const [exInner, eyInner] = polarToCartesian(cxPos, cyPos, innerR, endDeg);
  const [sxInner, syInner] = polarToCartesian(cxPos, cyPos, innerR, startDeg);

  return [
    `M ${sxOuter.toFixed(2)} ${syOuter.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 0 1 ${exOuter.toFixed(2)} ${eyOuter.toFixed(2)}`,
    `L ${exInner.toFixed(2)} ${eyInner.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 0 0 ${sxInner.toFixed(2)} ${syInner.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function formatClockHour(decimalHour: number): string {
  const h = Math.floor(((decimalHour % 24) + 24) % 24);
  const m = Math.round((decimalHour - Math.floor(decimalHour)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m === 60 ? 0 : m).padStart(2, '0')}`;
}

function renderActionIcon(icon?: InboxCommandAction['icon']) {
  const cls = 'h-4 w-4 shrink-0';
  switch (icon) {
    case 'summary':
      return <TextAlignStart className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'draft':
      return <Pencil className={cls} />;
    case 'calendar':
      return <Calendar className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

function renderAutomationIcon(icon?: InboxAutomationItem['icon']) {
  const cls = 'h-4 w-4 shrink-0';
  switch (icon) {
    case 'alarm':
      return <AlarmClock className={cls} />;
    case 'archive':
    default:
      return <Archive className={cls} />;
  }
}

export const InboxPulse: React.FC<InboxPulseProps> = ({
  layout = 'split',
  views = DEFAULT_INBOX_VIEWS,
  defaultViewId,
  searchPlaceholder = 'Ask Postal or type /',
  weeklySavedValue = '2h 10m',
  weeklySavedDelta = '+24%',
  weeklySavedDays = DEFAULT_WEEKLY_SAVED_DAYS,
  actions = DEFAULT_INBOX_ACTIONS,
  automations: controlledAutomations,
  defaultAutomations = DEFAULT_INBOX_AUTOMATIONS,
  onRunAction,
  onToggleAutomation,
  onSelectThread,
  onSelectHour,
  onQueryChange,
  onClose,
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();

  const [activeViewId, setActiveViewId] = useState(() =>
    defaultViewId && views.some((v) => v.id === defaultViewId)
      ? defaultViewId
      : (views[0]?.id ?? 'inbox-pulse'),
  );
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sortLongestFirst, setSortLongestFirst] = useState(true);
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [activeActionId, setActiveActionId] = useState<string>(actions[1]?.id ?? actions[0]?.id ?? '');
  const [lastTriggeredLabel, setLastTriggeredLabel] = useState<string | null>(null);
  const [selectedDayId, setSelectedDayId] = useState<string>(
    weeklySavedDays[4]?.id ?? weeklySavedDays[0]?.id ?? '',
  );
  const [internalAutomations, setInternalAutomations] =
    useState<InboxAutomationItem[]>(defaultAutomations);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const viewMenuRef = useRef<HTMLDivElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const currentView = useMemo(
    () => views.find((v) => v.id === activeViewId) ?? views[0] ?? DEFAULT_INBOX_VIEWS[0],
    [activeViewId, views],
  );

  const resolvedAutomations = controlledAutomations ?? internalAutomations;

  useEffect(() => {
    const onDocDown = (e: PointerEvent) => {
      if (viewMenuRef.current && !viewMenuRef.current.contains(e.target as Node)) {
        setViewMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const hourLookup = useMemo(() => {
    const map = new Map<number, InboxHourMetric>();
    for (let h = 0; h < 24; h += 1) map.set(h, { hour: h, received: 0, replied: 0 });
    for (const item of currentView.hours) {
      map.set(clamp(Math.round(item.hour), 0, 23), item);
    }
    return map;
  }, [currentView.hours]);

  const { totalReceived, totalReplied, maxHourVolume } = useMemo(() => {
    let rec = 0;
    let rep = 0;
    let maxVol = 1;
    hourLookup.forEach((m) => {
      rec += m.received;
      rep += m.replied;
      if (m.received > maxVol) maxVol = m.received;
    });
    return { totalReceived: rec, totalReplied: rep, maxHourVolume: maxVol };
  }, [hourLookup]);

  const sortedThreads = useMemo(() => {
    const list = [...currentView.waitingThreads];
    list.sort((a, b) => (sortLongestFirst ? b.waitHours - a.waitHours : a.waitHours - b.waitHours));
    return list;
  }, [currentView.waitingThreads, sortLongestFirst]);

  const maxWaitHours = useMemo(
    () => Math.max(...currentView.waitingThreads.map((t) => t.waitHours), 4.5),
    [currentView.waitingThreads],
  );

  const filteredActions = useMemo(() => {
    const clean = query.replace(/^\//, '').trim().toLowerCase();
    if (!clean) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(clean));
  }, [actions, query]);

  const maxSavedMinutes = useMemo(
    () => Math.max(...weeklySavedDays.map((d) => d.minutesSaved), 1),
    [weeklySavedDays],
  );

  const inspectedHour = hoveredHour ?? selectedHour;
  const inspectedMetric = inspectedHour !== null ? hourLookup.get(inspectedHour) ?? null : null;

  const triggerAction = useCallback(
    (action: InboxCommandAction) => {
      setActiveActionId(action.id);
      setLastTriggeredLabel(action.label);
      onRunAction?.(action);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setLastTriggeredLabel(null), 1800);
    },
    [onRunAction],
  );

  const toggleAutomation = (item: InboxAutomationItem) => {
    const nextEnabled = !item.enabled;
    if (controlledAutomations === undefined) {
      setInternalAutomations((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, enabled: nextEnabled } : a)),
      );
    }
    onToggleAutomation?.(item.id, nextEnabled);
  };

  const inspectedDay = weeklySavedDays.find((d) => d.id === selectedDayId);

  const showPulse = layout === 'split' || layout === 'pulse';
  const showCommands = layout === 'split' || layout === 'commands';

  // Radial geometry (SVG viewBox 0..264)
  const cxDial = 132;
  const cyDial = 132;
  const rInner = 40;
  const rMax = 104;
  const slotSpan = 15; // 360 / 24
  const wedgeAngle = 11.4;
  const nowAngle = currentView.nowHour * 15;
  const [nowInnerX, nowInnerY] = polarToCartesian(cxDial, cyDial, 35, nowAngle);
  const [nowTipX, nowTipY] = polarToCartesian(cxDial, cyDial, 111, nowAngle);

  return (
    <div className={cx('@container w-full select-none font-sans', className)}>
      <div
        className={cx(
          layout === 'split'
            ? 'grid grid-cols-1 gap-4 @[580px]:grid-cols-2 @[580px]:items-start'
            : 'mx-auto max-w-[380px]',
        )}
      >
      {/* -------------------------------------------------------------------- */}
      {/* Left Card: Inbox Pulse Radial Dial & Queue                           */}
      {/* -------------------------------------------------------------------- */}
      {showPulse && (
        <section
          aria-label="Inbox pulse telemetry"
          className={cx(
            'flex flex-col rounded-[24px] p-4 sm:p-5 ring-1 transition-colors',
            'bg-white text-neutral-900 ring-black/[0.08]',
            'dark:bg-[#171719] dark:text-neutral-100 dark:ring-white/[0.08]',
          )}
          style={{
            boxShadow: '0 1px 2px rgba(0,0,0,0.05), 0 18px 40px -28px rgba(0,0,0,0.32)',
          }}
        >
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2">
            <div ref={viewMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={viewMenuOpen}
                onClick={() => setViewMenuOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg py-1 pr-1.5 text-[13px] font-medium text-neutral-900 transition-colors hover:text-neutral-700 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:text-neutral-100 dark:hover:text-white dark:focus-visible:ring-white/40"
              >
                <Activity className="h-4 w-4 text-[#3B82F6]" />
                <span>{currentView.label}</span>
                <ChevronDown
                  className={cx(
                    'h-3.5 w-3.5 text-neutral-400 transition-transform duration-150',
                    viewMenuOpen && 'rotate-180',
                  )}
                />
              </button>

              {viewMenuOpen && views.length > 1 && (
                <div
                  role="listbox"
                  aria-label="Select inbox view"
                  className="absolute left-0 top-full z-20 mt-1.5 min-w-[164px] rounded-xl border border-neutral-200 bg-white p-1 shadow-md dark:border-white/[0.1] dark:bg-[#1F1F23]"
                >
                  {views.map((v) => {
                    const selected = v.id === currentView.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setActiveViewId(v.id);
                          setSelectedHour(null);
                          setSelectedThreadId(null);
                          setViewMenuOpen(false);
                        }}
                        className={cx(
                          'flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                          selected
                            ? 'bg-neutral-100 font-medium text-neutral-950 dark:bg-white/[0.1] dark:text-white'
                            : 'text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-white/[0.05]',
                        )}
                      >
                        <span>{v.label}</span>
                        <span className="font-sans text-[10px] text-neutral-400">{v.avgReply}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Reset view selection"
              onClick={() => {
                setSelectedHour(null);
                setHoveredHour(null);
                setSelectedThreadId(null);
                onClose?.();
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:bg-white/[0.06] dark:text-neutral-400 dark:hover:bg-white/[0.12] dark:hover:text-neutral-100 dark:focus-visible:ring-white/40"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* KPI Metric Row */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-[26px] font-semibold leading-none tracking-tight tabular-nums text-neutral-950 dark:text-white">
                {currentView.avgReply}
              </span>
              <span className="font-sans text-[10.5px] uppercase tracking-[0.06em] text-neutral-500 dark:text-neutral-400">
                AVG REPLY
              </span>
            </div>

            <span
              className={cx(
                'rounded-full px-2 py-0.5 font-sans text-[11px] font-medium tabular-nums',
                currentView.deltaPositive !== false
                  ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400',
              )}
            >
              {currentView.deltaLabel}
            </span>
          </div>

          {/* Radial 24h Dial */}
          <div className="relative mx-auto mt-3 w-full max-w-[258px]">
            <svg
              viewBox="0 0 264 264"
              role="img"
              tabIndex={0}
              aria-label={`24-hour inbox radial volume chart. Peak window ${currentView.peakLabel}, ${totalReceived} received, ${totalReplied} replied. Use Left and Right arrow keys to inspect hours.`}
              onPointerDown={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  const step = e.key === 'ArrowRight' ? 1 : -1;
                  setSelectedHour((prev) => {
                    const next = ((prev ?? 10) + step + 24) % 24;
                    const metric = hourLookup.get(next);
                    if (metric) onSelectHour?.(metric);
                    return next;
                  });
                } else if (e.key === 'Escape') {
                  setSelectedHour(null);
                  setHoveredHour(null);
                }
              }}
              onPointerLeave={() => setHoveredHour(null)}
              className="block h-auto w-full cursor-pointer overflow-visible outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 rounded-full [-webkit-tap-highlight-color:transparent]"
            >
              {/* Cardinal ticks & hour labels (00, 06, 12, 18) */}
              {[
                { label: '00', angle: 0, tx: cxDial, ty: 12, anchor: 'middle' as const },
                { label: '06', angle: 90, tx: 251, ty: cyDial + 3.5, anchor: 'middle' as const },
                { label: '12', angle: 180, tx: cxDial, ty: 256, anchor: 'middle' as const },
                { label: '18', angle: 270, tx: 13, ty: cyDial + 3.5, anchor: 'middle' as const },
              ].map((tick) => {
                const [t1x, t1y] = polarToCartesian(cxDial, cyDial, 108, tick.angle);
                const [t2x, t2y] = polarToCartesian(cxDial, cyDial, 113, tick.angle);
                return (
                  <g key={tick.label}>
                    <line
                      x1={t1x}
                      y1={t1y}
                      x2={t2x}
                      y2={t2y}
                      stroke="currentColor"
                      strokeWidth={1.2}
                      className="text-neutral-300 dark:text-white/20"
                    />
                    <text
                      x={tick.tx}
                      y={tick.ty}
                      textAnchor={tick.anchor}
                      className="fill-neutral-400 dark:fill-neutral-500 font-sans text-[10px] tabular-nums"
                    >
                      {tick.label}
                    </text>
                  </g>
                );
              })}

              {/* 24 Radial Wedges */}
              {Array.from({ length: 24 }, (_, hour) => {
                const metric = hourLookup.get(hour) ?? { hour, received: 0, replied: 0 };
                const centerDeg = hour * slotSpan;
                const startDeg = centerDeg - wedgeAngle / 2;
                const endDeg = centerDeg + wedgeAngle / 2;
                const isInspected = inspectedHour === hour;

                const recFrac = metric.received > 0 ? clamp(metric.received / maxHourVolume, 0.1, 1) : 0;
                const repFrac =
                  metric.replied > 0
                    ? clamp(metric.replied / maxHourVolume, 0.08, Math.max(0.1, recFrac))
                    : 0;

                const recOuter = rInner + recFrac * (rMax - rInner);
                const repRadius = rInner + repFrac * (rMax - rInner);
                const [rLine1x, rLine1y] = polarToCartesian(cxDial, cyDial, repRadius, startDeg + 1.1);
                const [rLine2x, rLine2y] = polarToCartesian(cxDial, cyDial, repRadius, endDeg - 1.1);

                return (
                  <g
                    key={hour}
                    onPointerEnter={() => setHoveredHour(hour)}
                    onClick={() => {
                      const next = selectedHour === hour ? null : hour;
                      setSelectedHour(next);
                      onSelectHour?.(metric);
                    }}
                  >
                    {/* Track slot */}
                    <path
                      d={buildWedgePath(cxDial, cyDial, rInner, rMax, startDeg, endDeg)}
                      className={cx(
                        'transition-colors duration-150',
                        isInspected
                          ? 'fill-neutral-200 dark:fill-white/[0.12]'
                          : 'fill-neutral-100 dark:fill-white/[0.045]',
                      )}
                    />

                    {/* Active received wedge */}
                    {metric.received > 0 && (
                      <path
                        d={buildWedgePath(cxDial, cyDial, rInner, recOuter, startDeg, endDeg)}
                        fill={
                          isInspected
                            ? '#60A5FA'
                            : recFrac >= 0.45
                              ? '#2E6DF6'
                              : '#234B9E'
                        }
                        className="transition-colors duration-150"
                      />
                    )}

                    {/* Replied level notch */}
                    {metric.replied > 0 && (
                      <line
                        x1={rLine1x}
                        y1={rLine1y}
                        x2={rLine2x}
                        y2={rLine2y}
                        stroke="white"
                        strokeOpacity={0.92}
                        strokeWidth={1.6}
                        strokeLinecap="round"
                      />
                    )}
                  </g>
                );
              })}

              {/* Center Circle & Readout */}
              <circle
                cx={cxDial}
                cy={cyDial}
                r={33}
                className="fill-white stroke-neutral-200 dark:fill-[#171719] dark:stroke-white/[0.12]"
                strokeWidth={1}
              />
              <text
                x={cxDial}
                y={cyDial - 2}
                textAnchor="middle"
                className="fill-neutral-950 dark:fill-white font-sans text-[13px] font-semibold tabular-nums"
              >
                {inspectedMetric
                  ? `${String(inspectedMetric.hour).padStart(2, '0')}:00`
                  : currentView.peakLabel}
              </text>
              <text
                x={cxDial}
                y={cyDial + 12}
                textAnchor="middle"
                className="fill-neutral-500 dark:fill-neutral-400 font-sans text-[8.5px] uppercase tracking-[0.08em]"
              >
                {inspectedMetric
                  ? `${inspectedMetric.received} IN · ${inspectedMetric.replied} R`
                  : 'PEAK'}
              </text>

              {/* Current Time Pointer Needle (`NOW 14:30`) */}
              <g className="pointer-events-none">
                <line
                  x1={nowInnerX}
                  y1={nowInnerY}
                  x2={nowTipX}
                  y2={nowTipY}
                  stroke="currentColor"
                  strokeWidth={1.4}
                  className="text-neutral-900 dark:text-white"
                />
                <circle
                  cx={nowTipX}
                  cy={nowTipY}
                  r={3.2}
                  className="fill-neutral-900 dark:fill-white"
                />
                <text
                  x={nowTipX - 4}
                  y={nowTipY + 14}
                  textAnchor={nowAngle >= 180 ? 'end' : 'middle'}
                  className="fill-neutral-700 dark:fill-neutral-300 font-sans text-[9.5px] uppercase tracking-[0.05em] tabular-nums"
                >
                  {`NOW ${formatClockHour(currentView.nowHour)}`}
                </text>
              </g>
            </svg>
          </div>

          {/* Dial Legend Row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-sans uppercase tracking-[0.05em] text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-3 rounded-[2px] bg-[#2E6DF6]" />
                RECEIVED
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[1.5px] w-2.5 bg-neutral-900 dark:bg-white" />
                REPLIED
              </span>
            </div>
            <span className="tabular-nums text-neutral-600 dark:text-neutral-400">
              {totalReceived} IN · {totalReplied} REPL
            </span>
          </div>

          {/* Waiting Queue */}
          <div className="mt-4 border-t border-neutral-200/80 pt-3.5 dark:border-white/[0.06]">
            <div className="flex items-center justify-between gap-2 font-sans text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-500">
              <span>WAITING ON YOU</span>
              <button
                type="button"
                onClick={() => setSortLongestFirst((prev) => !prev)}
                className="cursor-pointer rounded px-1 py-0.5 transition-colors hover:text-neutral-800 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:hover:text-neutral-300 dark:focus-visible:ring-white/40"
              >
                {sortLongestFirst ? 'LONGEST FIRST' : 'SHORTEST FIRST'}
              </button>
            </div>

            <div className="mt-2.5 space-y-2">
              {sortedThreads.map((thread) => {
                const isSelected = selectedThreadId === thread.id;
                const pct = clamp((thread.waitHours / maxWaitHours) * 100, 12, 100);
                const urgent = thread.waitHours >= 3.5;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      setSelectedThreadId((prev) => (prev === thread.id ? null : thread.id));
                      onSelectThread?.(thread);
                    }}
                    title={thread.subject}
                    className={cx(
                      'grid w-full cursor-pointer grid-cols-[84px_1fr_auto] items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                      isSelected
                        ? 'bg-neutral-100 dark:bg-white/[0.06]'
                        : 'hover:bg-neutral-50 dark:hover:bg-white/[0.03]',
                    )}
                  >
                    <span className="truncate font-sans text-[10.5px] uppercase tracking-[0.04em] text-neutral-700 dark:text-neutral-300">
                      {thread.sender}
                    </span>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-white/[0.06]">
                      <motion.div
                        initial={prefersReducedMotion ? false : { width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className={cx(
                          'h-full rounded-full',
                          urgent ? 'bg-[#E39A1C]' : 'bg-[#4687E8]',
                        )}
                      />
                    </div>

                    <span
                      className={cx(
                        'font-sans text-[11px] font-medium tabular-nums',
                        urgent
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-neutral-700 dark:text-neutral-200',
                      )}
                    >
                      {thread.waitHours.toFixed(1)}H
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Streak Footer Pill */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-100/90 px-3 py-2 dark:bg-white/[0.04]">
            <div className="flex items-center gap-2 font-sans text-[10.5px] uppercase tracking-[0.06em]">
              <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span className="text-neutral-700 dark:text-neutral-300">INBOX ZERO</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                {currentView.streakDays} DAYS
              </span>
            </div>

            <div className="flex items-center gap-1" aria-label={`${currentView.streakDays} of 7 days streak`}>
              {Array.from({ length: 7 }, (_, i) => {
                const lit = i < currentView.streakDays;
                return (
                  <span
                    key={i}
                    className={cx(
                      'h-1.5 w-1.5 rounded-full transition-colors',
                      lit
                        ? 'bg-amber-500 dark:bg-amber-400'
                        : 'bg-neutral-300 dark:bg-white/[0.14]',
                    )}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* -------------------------------------------------------------------- */}
      {/* Right Card: Command Search, Weekly Saved & Automations               */}
      {/* -------------------------------------------------------------------- */}
      {showCommands && (
        <section
          aria-label="Inbox command bar and automations"
          className={cx(
            'flex flex-col rounded-[24px] p-4 sm:p-5 ring-1 transition-colors',
            'bg-white text-neutral-900 ring-black/[0.08]',
            'dark:bg-[#171719] dark:text-neutral-100 dark:ring-white/[0.08]',
          )}
          style={{
            boxShadow: '0 1px 2px rgba(0,0,0,0.05), 0 18px 40px -28px rgba(0,0,0,0.32)',
          }}
        >
          {/* Command Search Input */}
          <div className="flex items-center gap-2.5 border-b border-neutral-200/80 pb-3 dark:border-white/[0.07]">
            <Search className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                onQueryChange?.(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && filteredActions.length > 0) {
                  e.preventDefault();
                  const curIdx = filteredActions.findIndex((a) => a.id === activeActionId);
                  const next = filteredActions[(curIdx + 1) % filteredActions.length];
                  if (next) setActiveActionId(next.id);
                } else if (e.key === 'ArrowUp' && filteredActions.length > 0) {
                  e.preventDefault();
                  const curIdx = filteredActions.findIndex((a) => a.id === activeActionId);
                  const next =
                    filteredActions[(curIdx - 1 + filteredActions.length) % filteredActions.length];
                  if (next) setActiveActionId(next.id);
                } else if (e.key === 'Enter' && filteredActions.length > 0) {
                  const chosen =
                    filteredActions.find((a) => a.id === activeActionId) ?? filteredActions[0];
                  if (chosen) triggerAction(chosen);
                } else if (e.key === 'Escape' && query) {
                  setQuery('');
                  onQueryChange?.('');
                }
              }}
              placeholder={searchPlaceholder}
              aria-label="Search inbox commands"
              className="w-full min-w-0 bg-transparent text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus-visible:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />
            <button
              type="button"
              onClick={() => {
                if (query) {
                  setQuery('');
                  onQueryChange?.('');
                } else {
                  searchInputRef.current?.focus();
                }
              }}
              aria-label={query ? 'Clear command query' : 'Focus search'}
              className="inline-flex h-5 min-w-[20px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] bg-neutral-100 px-1.5 font-sans text-[10px] text-neutral-500 transition-colors hover:bg-neutral-200 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:bg-white/[0.08] dark:text-neutral-400 dark:hover:bg-white/[0.14] dark:focus-visible:ring-white/40"
            >
              {query ? '×' : '/'}
            </button>
          </div>

          {/* Weekly Saved Card */}
          <div className="mt-3.5 rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-3.5 dark:border-white/[0.06] dark:bg-[#1E1E21]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[16px] font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
                  {inspectedDay && inspectedDay.id !== weeklySavedDays[4]?.id
                    ? `${inspectedDay.minutesSaved}m`
                    : weeklySavedValue}
                </span>
                <span className="font-sans text-[10px] uppercase tracking-[0.06em] text-neutral-500 dark:text-neutral-400">
                  {inspectedDay && inspectedDay.id !== weeklySavedDays[4]?.id
                    ? `SAVED ${inspectedDay.fullDay}`
                    : 'SAVED THIS WEEK'}
                </span>
              </div>

              <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-sans text-[10.5px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                {weeklySavedDelta}
              </span>
            </div>

            {/* 7-Day Two-Tone Stacked Bars */}
            <div className="mt-3 grid grid-cols-7 items-end gap-2">
              {weeklySavedDays.map((dayItem) => {
                const isActive = dayItem.id === selectedDayId;
                const totalHeight = Math.max(3, Math.round((dayItem.minutesSaved / maxSavedMinutes) * 32));
                const assistedRatio = clamp(dayItem.assistedRatio ?? 0.45, 0.2, 0.8);
                const lowerH = Math.max(2, Math.round(totalHeight * (1 - assistedRatio)));
                const upperH = Math.max(1, totalHeight - lowerH);

                return (
                  <button
                    key={dayItem.id}
                    type="button"
                    onClick={() => setSelectedDayId(dayItem.id)}
                    aria-label={`${dayItem.fullDay}: ${dayItem.minutesSaved} minutes saved`}
                    className="group flex cursor-pointer flex-col items-center gap-1.5 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 rounded-md py-0.5"
                  >
                    <div className="flex h-9 w-full flex-col items-center justify-end gap-[2px]">
                      <span
                        className={cx(
                          'w-full max-w-[26px] rounded-[3px] transition-colors',
                          isActive
                            ? 'bg-[#60A5FA] dark:bg-[#4E8CF7]'
                            : 'bg-sky-400/50 group-hover:bg-sky-400/80 dark:bg-[#5B84B1]/70 dark:group-hover:bg-[#5B84B1]',
                        )}
                        style={{ height: upperH }}
                      />
                      <span
                        className={cx(
                          'w-full max-w-[26px] rounded-[3px] transition-colors',
                          isActive
                            ? 'bg-[#3B82F6] dark:bg-[#2F6FED]'
                            : 'bg-sky-500/75 group-hover:bg-sky-500 dark:bg-[#3A68A1]/85 dark:group-hover:bg-[#4578B8]',
                        )}
                        style={{ height: lowerH }}
                      />
                    </div>
                    <span
                      className={cx(
                        'font-sans text-[10px] transition-colors',
                        isActive
                          ? 'font-semibold text-neutral-950 dark:text-white'
                          : 'text-neutral-400 dark:text-neutral-500',
                      )}
                    >
                      {dayItem.day}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Catch Up Command Actions */}
          <div className="mt-4">
            <div className="flex items-center justify-between px-1">
              <span className="font-sans text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-500">
                CATCH UP
              </span>
              {lastTriggeredLabel && (
                <span className="font-sans text-[10px] text-blue-600 dark:text-blue-400">
                  Ran “{lastTriggeredLabel}”
                </span>
              )}
            </div>

            <div className="mt-1.5 space-y-1">
              {filteredActions.length === 0 ? (
                <p className="rounded-xl px-3 py-2.5 text-xs text-neutral-400 dark:text-neutral-500">
                  No matching commands
                </p>
              ) : (
                filteredActions.map((action) => {
                  const selected = action.id === activeActionId;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onMouseEnter={() => setActiveActionId(action.id)}
                      onClick={() => triggerAction(action)}
                      className={cx(
                        'flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                        selected
                          ? 'bg-neutral-100 text-neutral-950 ring-1 ring-black/[0.05] dark:bg-white/[0.08] dark:text-white dark:ring-white/[0.06]'
                          : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/[0.04]',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5 text-[13px] font-medium">
                        <span
                          className={cx(
                            selected
                              ? 'text-neutral-900 dark:text-neutral-100'
                              : 'text-neutral-400 dark:text-neutral-500',
                          )}
                        >
                          {renderActionIcon(action.icon)}
                        </span>
                        <span className="truncate">{action.label}</span>
                        {typeof action.badgeCount === 'number' && action.badgeCount > 0 && (
                          <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2E6DF6] px-1 text-[10px] font-semibold text-white tabular-nums">
                            {action.badgeCount}
                          </span>
                        )}
                      </span>

                      {action.shortcut ? (
                        <kbd className="rounded-[5px] bg-neutral-200/70 px-1.5 py-0.5 font-sans text-[10px] text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-400">
                          {action.shortcut}
                        </kbd>
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Automations Toggle List */}
          <div className="mt-4 border-t border-neutral-200/80 pt-3.5 dark:border-white/[0.06]">
            <span className="px-1 font-sans text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-500">
              AUTOMATIONS
            </span>

            <div className="mt-2 space-y-2.5">
              {resolvedAutomations.map((item) => {
                const switchId = `${uid}-auto-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl px-1.5 py-1"
                  >
                    <label htmlFor={switchId} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                      <span className="text-neutral-400 dark:text-neutral-500">
                        {renderAutomationIcon(item.icon)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                          {item.title}
                        </span>
                        <span className="block truncate font-sans text-[9.5px] uppercase tracking-[0.05em] text-neutral-400 dark:text-neutral-500">
                          {item.subtitle}
                        </span>
                      </span>
                    </label>

                    <button
                      id={switchId}
                      type="button"
                      role="switch"
                      aria-checked={item.enabled}
                      onClick={() => toggleAutomation(item)}
                      className={cx(
                        'relative inline-flex h-[20px] w-9 shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-200 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                        item.enabled
                          ? 'bg-[#2E6DF6]'
                          : 'bg-neutral-200 dark:bg-white/[0.14]',
                      )}
                    >
                      <motion.span
                        initial={false}
                        animate={{ x: item.enabled ? 16 : 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 30, mass: 0.5 }
                        }
                        className="block h-4 w-4 rounded-full bg-white shadow-xs"
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
      </div>
    </div>
  );
};

export default InboxPulse;
