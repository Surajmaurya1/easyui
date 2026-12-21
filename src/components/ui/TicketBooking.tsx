'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Loader2, Minus, Plus, RotateCcw } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  TicketBooking — interactive cinema & event seat booking card with curved  */
/*  screen, ticket stepper, smart contiguous group hover preview & tooltip,   */
/*  customizable grid/aisles/pricing, async booking pass, and light/dark UI.  */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export type TicketSeatStatus = 'available' | 'taken';
export type TicketBookingTheme = 'auto' | 'light' | 'dark';
export type TicketSelectionMode = 'contiguous' | 'individual';

export interface TicketSeat {
  id: string;
  row: string;
  number: number;
  status?: TicketSeatStatus;
  /** Optional seat-level price override (defaults to `pricePerSeat`). */
  price?: number;
  /** Optional tier label (for example `"VIP"` or `"Standard"`). */
  tier?: string;
}

export interface TicketBookingSummary {
  seats: TicketSeat[];
  ticketCount: number;
  totalPrice: number;
  currency: string;
  formattedTotal: string;
  formattedSeats: string;
}

export interface TicketLegendLabels {
  free?: string;
  taken?: string;
  yours?: string;
}

export interface TicketBookingProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Event, movie, or show title. Default: `"Doomsday"`. */
  title?: string;
  /** Event metadata line (date, time, venue). Default: `"Sat 22 Nov · 20:30 · Hall 3"`. */
  subtitle?: string;
  /** Show the curved stage/screen indicator above the seat map. Default: `true`. */
  showScreen?: boolean;
  /** Label centered below the screen curve. Default: `"SCREEN"`. */
  screenLabel?: string;

  /** Row labels from front to back when using generated seats. Default: `['A'..'H']`. */
  rows?: string[];
  /** Number of seats per row when using generated seats. Default: `12`. */
  columns?: number;
  /** Column number(s) after which an aisle gap is placed. Default: `6`. */
  aisleAfter?: number | number[];
  /** Seat IDs marked as occupied/unavailable (for example `['A1', 'B5']`). */
  takenSeats?: string[];
  /** Full custom seat list overriding generated rows/columns/takenSeats. */
  seats?: TicketSeat[];

  /** Controlled selected seat IDs. */
  selectedSeats?: string[];
  /** Uncontrolled initial selected seat IDs. Default: `['D4', 'D5', 'D6']`. */
  defaultSelectedSeats?: string[];
  /** Fired whenever the selected seats change. */
  onSelectedSeatsChange?: (seats: TicketSeat[]) => void;

  /** Controlled ticket quantity. */
  ticketCount?: number;
  /** Uncontrolled initial ticket quantity. Default: `3`. */
  defaultTicketCount?: number;
  /** Fired whenever the ticket quantity changes. */
  onTicketCountChange?: (count: number) => void;
  /** Minimum ticket quantity allowed in stepper. Default: `1`. */
  minTickets?: number;
  /** Maximum ticket quantity allowed in stepper. Default: `8`. */
  maxTickets?: number;
  /** Show the header ticket count stepper (`- N tickets +`). Default: `true`. */
  showTicketStepper?: boolean;
  /** Selection mode: `"contiguous"` snaps N adjacent seats together; `"individual"` toggles one seat per click. Default: `"contiguous"`. */
  selectionMode?: TicketSelectionMode;

  /** Price per seat used when a seat does not define its own `price`. Default: `12`. */
  pricePerSeat?: number;
  /** Currency prefix symbol. Default: `"$"`. */
  currency?: string;
  /** Custom price formatter overriding `${currency}${amount.toFixed(2)}`. */
  formatPrice?: (amount: number) => string;

  /** Primary CTA button label prefix. Default: `"Book seats"`. */
  ctaLabel?: string;
  /** Async-safe handler fired when the primary CTA button is clicked. */
  onBook?: (summary: TicketBookingSummary) => void | Promise<void>;
  /** Transition to an interactive confirmation pass after booking succeeds. Default: `true`. */
  showConfirmation?: boolean;

  /** Accent hex color for selected seats and hover highlights. Default: `"#3B82F6"`. */
  accentColor?: string;
  /** Show the Free / Taken / Yours legend below the grid. Default: `true`. */
  showLegend?: boolean;
  /** Customize legend status text. */
  legendLabels?: TicketLegendLabels;
  /** Surface theme: `"auto"` (follows Tailwind `.dark`), `"light"`, or `"dark"`. Default: `"auto"`. */
  theme?: TicketBookingTheme;
  /** Disables all interactive seat selection and booking actions. Default: `false`. */
  disabled?: boolean;
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const DEFAULT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const DEFAULT_TAKEN_SEATS = [
  'A1', 'A2', 'A11',
  'B1', 'B5', 'B6',
  'C2', 'C5',
  'D1', 'D7', 'D8', 'D9',
  'E1', 'E2', 'E7', 'E11', 'E12',
  'F1', 'F2', 'F3',
  'G4', 'G5', 'G8',
  'H2', 'H3', 'H11', 'H12',
];

function normalizeAisles(aisleAfter: number | number[] | undefined, maxCol: number): number[] {
  const arr = Array.isArray(aisleAfter) ? aisleAfter : aisleAfter !== undefined ? [aisleAfter] : [];
  return Array.from(
    new Set(arr.filter((n) => Number.isInteger(n) && n >= 1 && n < maxCol)),
  ).sort((a, b) => a - b);
}

function splitIntoAisleBlocks(rowSeats: TicketSeat[], aisles: number[]): TicketSeat[][] {
  if (aisles.length === 0) return [rowSeats];
  const blocks: TicketSeat[][] = [];
  let startCol = -Infinity;
  for (const breakCol of aisles) {
    blocks.push(rowSeats.filter((s) => s.number > startCol && s.number <= breakCol));
    startCol = breakCol;
  }
  blocks.push(rowSeats.filter((s) => s.number > startCol));
  return blocks.filter((b) => b.length > 0);
}

function findBestContiguousRun(
  seats: TicketSeat[],
  anchorNumber: number,
  count: number,
): TicketSeat[] | null {
  if (count <= 0 || seats.length < count) return null;
  const sorted = [...seats].sort((a, b) => a.number - b.number);
  const candidates: { run: TicketSeat[]; score: number }[] = [];

  for (let i = 0; i <= sorted.length - count; i += 1) {
    const window = sorted.slice(i, i + count);
    const isValid = window.every((seat, idx) => {
      if (seat.status === 'taken') return false;
      if (idx > 0 && seat.number !== window[idx - 1].number + 1) return false;
      return true;
    });
    if (!isValid) continue;

    // Prefer runs starting at anchorNumber, then runs containing anchorNumber, then closest midpoint
    const startsAtAnchor = window[0].number === anchorNumber;
    const containsAnchor = anchorNumber >= window[0].number && anchorNumber <= window[count - 1].number;
    const mid = (window[0].number + window[count - 1].number) / 2;
    const dist = Math.abs(mid - anchorNumber);
    const priority = startsAtAnchor ? 0 : containsAnchor ? 10 + dist : 100 + dist;
    candidates.push({ run: window, score: priority });
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.score - b.score);
  return candidates[0].run;
}

function resolveGroupForAnchor(
  allSeats: TicketSeat[],
  rowOrder: string[],
  aisles: number[],
  anchor: TicketSeat,
  count: number,
): TicketSeat[] {
  if (anchor.status === 'taken' || count <= 0) return [];
  if (count === 1) return [anchor];

  const rowSeats = allSeats
    .filter((s) => s.row === anchor.row)
    .sort((a, b) => a.number - b.number);

  // 1. Try contiguous seats in the same aisle block
  const blocks = splitIntoAisleBlocks(rowSeats, aisles);
  const activeBlock = blocks.find((b) => b.some((s) => s.id === anchor.id));
  if (activeBlock) {
    const blockRun = findBestContiguousRun(activeBlock, anchor.number, count);
    if (blockRun) return blockRun;
  }

  // 2. Try contiguous seats anywhere in the same row
  const rowRun = findBestContiguousRun(rowSeats, anchor.number, count);
  if (rowRun) return rowRun;

  // 3. Fallback: nearest available seats in the same row (or overall if row has fewer than count)
  const rowAvail = rowSeats
    .filter((s) => s.status !== 'taken')
    .sort((a, b) => Math.abs(a.number - anchor.number) - Math.abs(b.number - anchor.number));

  if (rowAvail.length >= count) {
    return rowAvail.slice(0, count).sort((a, b) => a.number - b.number);
  }

  const rowIdxMap = new Map(rowOrder.map((r, idx) => [r, idx]));
  const anchorRowIdx = rowIdxMap.get(anchor.row) ?? 0;
  const remainingNeeded = count - rowAvail.length;
  const otherAvail = allSeats
    .filter((s) => s.row !== anchor.row && s.status !== 'taken')
    .sort((a, b) => {
      const dr =
        Math.abs((rowIdxMap.get(a.row) ?? 0) - anchorRowIdx) -
        Math.abs((rowIdxMap.get(b.row) ?? 0) - anchorRowIdx);
      if (dr !== 0) return dr;
      return Math.abs(a.number - anchor.number) - Math.abs(b.number - anchor.number);
    });

  return [...rowAvail, ...otherAvail.slice(0, remainingNeeded)];
}

function formatSeatNumbersCompact(numbers: number[]): string {
  const sorted = [...numbers].sort((a, b) => a - b);
  if (sorted.length === 0) return '';
  if (sorted.length === 1) return String(sorted[0]);
  const isContiguous = sorted.every((n, i) => i === 0 || n === sorted[i - 1] + 1);
  if (isContiguous) {
    return `${sorted[0]}–${sorted[sorted.length - 1]}`;
  }
  return sorted.join(', ');
}

function formatSeatGroups(
  seats: TicketSeat[],
  rowOrder: string[],
): { primary: string; secondary: string; flat: string } {
  if (seats.length === 0) {
    return { primary: 'No seats selected', secondary: '', flat: 'No seats' };
  }
  const byRow = new Map<string, number[]>();
  for (const s of seats) {
    const list = byRow.get(s.row) ?? [];
    list.push(s.number);
    byRow.set(s.row, list);
  }

  const orderedRows = Array.from(byRow.keys()).sort(
    (a, b) => rowOrder.indexOf(a) - rowOrder.indexOf(b),
  );

  if (orderedRows.length === 1) {
    const row = orderedRows[0];
    const nums = byRow.get(row) ?? [];
    const compact = formatSeatNumbersCompact(nums);
    const label = nums.length === 1 ? 'Seat' : 'Seats';
    return {
      primary: `Row ${row}`,
      secondary: `· ${label} ${compact}`,
      flat: `Row ${row} · ${label} ${compact}`,
    };
  }

  const tokens = orderedRows.map((row) => {
    const nums = (byRow.get(row) ?? []).sort((a, b) => a - b);
    return `${row}${formatSeatNumbersCompact(nums)}`;
  });
  return {
    primary: `${seats.length} seats`,
    secondary: `· ${tokens.join(', ')}`,
    flat: tokens.join(', '),
  };
}

function formatTooltip(seats: TicketSeat[], rowOrder: string[]): string {
  if (seats.length === 0) return '';
  const byRow = new Map<string, number[]>();
  for (const s of seats) {
    const list = byRow.get(s.row) ?? [];
    list.push(s.number);
    byRow.set(s.row, list);
  }
  if (byRow.size === 1) {
    const [row, nums] = Array.from(byRow.entries())[0];
    return `Row ${row} · ${formatSeatNumbersCompact(nums)}`;
  }
  const ordered = Array.from(byRow.keys()).sort(
    (a, b) => rowOrder.indexOf(a) - rowOrder.indexOf(b),
  );
  return ordered.map((r) => `${r}${formatSeatNumbersCompact(byRow.get(r) ?? [])}`).join(' · ');
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(59, 130, 246, ${alpha})`;
}

export const TicketBooking: React.FC<TicketBookingProps> = ({
  title = 'Doomsday',
  subtitle = 'Sat 22 Nov · 20:30 · Hall 3',
  showScreen = true,
  screenLabel = 'SCREEN',
  rows = DEFAULT_ROWS,
  columns = 12,
  aisleAfter = 6,
  takenSeats = DEFAULT_TAKEN_SEATS,
  seats: customSeats,
  selectedSeats,
  defaultSelectedSeats = ['D4', 'D5', 'D6'],
  onSelectedSeatsChange,
  ticketCount,
  defaultTicketCount = 3,
  onTicketCountChange,
  minTickets = 1,
  maxTickets = 8,
  showTicketStepper = true,
  selectionMode = 'contiguous',
  pricePerSeat = 12,
  currency = '$',
  formatPrice,
  ctaLabel = 'Book seats',
  onBook,
  showConfirmation = true,
  accentColor = '#3B82F6',
  showLegend = true,
  legendLabels,
  theme = 'auto',
  disabled = false,
  className,
  style,
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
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

  const isDark = theme === 'dark' ? true : theme === 'light' ? false : detectedDark;

  const { seatList, rowOrder, maxCol, aisles } = useMemo(() => {
    if (customSeats && customSeats.length > 0) {
      const seenRows: string[] = [];
      let highestCol = 1;
      for (const s of customSeats) {
        if (!seenRows.includes(s.row)) seenRows.push(s.row);
        if (s.number > highestCol) highestCol = s.number;
      }
      const orderedRows =
        rows.length > 0 && rows.some((r) => seenRows.includes(r))
          ? [...rows.filter((r) => seenRows.includes(r)), ...seenRows.filter((r) => !rows.includes(r))]
          : seenRows;
      return {
        seatList: customSeats,
        rowOrder: orderedRows,
        maxCol: highestCol,
        aisles: normalizeAisles(aisleAfter, highestCol),
      };
    }

    const takenSet = new Set(takenSeats);
    const generated: TicketSeat[] = [];
    const safeCols = Math.max(1, columns);
    for (const r of rows) {
      for (let c = 1; c <= safeCols; c += 1) {
        const id = `${r}${c}`;
        generated.push({
          id,
          row: r,
          number: c,
          status: takenSet.has(id) ? 'taken' : 'available',
          price: pricePerSeat,
        });
      }
    }
    return {
      seatList: generated,
      rowOrder: rows,
      maxCol: safeCols,
      aisles: normalizeAisles(aisleAfter, safeCols),
    };
  }, [customSeats, rows, columns, takenSeats, pricePerSeat, aisleAfter]);

  const seatById = useMemo(() => new Map(seatList.map((s) => [s.id, s])), [seatList]);
  const availableCount = useMemo(
    () => seatList.filter((s) => s.status !== 'taken').length,
    [seatList],
  );

  const safeMin = Math.max(1, minTickets);
  const safeMax = Math.max(safeMin, Math.min(maxTickets, Math.max(1, availableCount)));

  const [internalTicketCount, setInternalTicketCount] = useState(() =>
    clamp(defaultTicketCount, safeMin, safeMax),
  );
  const currentTicketCount = clamp(ticketCount ?? internalTicketCount, safeMin, safeMax);

  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>(() =>
    defaultSelectedSeats.filter((id) => {
      const seat = seatById.get(id);
      return seat && seat.status !== 'taken';
    }),
  );
  const activeSelectedIds = useMemo(() => {
    const raw = selectedSeats ?? internalSelectedIds;
    return raw.filter((id) => {
      const s = seatById.get(id);
      return s && s.status !== 'taken';
    });
  }, [selectedSeats, internalSelectedIds, seatById]);

  const selectedSet = useMemo(() => new Set(activeSelectedIds), [activeSelectedIds]);
  const selectedSeatObjects = useMemo(
    () => activeSelectedIds.map((id) => seatById.get(id)).filter((s): s is TicketSeat => Boolean(s)),
    [activeSelectedIds, seatById],
  );

  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);
  const [bookingPending, setBookingPending] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<
    (TicketBookingSummary & { reference: string }) | null
  >(null);

  const commitSeats = useCallback(
    (nextSeats: TicketSeat[]) => {
      const nextIds = nextSeats.map((s) => s.id);
      if (selectedSeats === undefined) {
        setInternalSelectedIds(nextIds);
      }
      onSelectedSeatsChange?.(nextSeats);
    },
    [selectedSeats, onSelectedSeatsChange],
  );

  const commitTicketCount = useCallback(
    (nextCount: number) => {
      const clamped = clamp(nextCount, safeMin, safeMax);
      if (ticketCount === undefined) {
        setInternalTicketCount(clamped);
      }
      onTicketCountChange?.(clamped);

      if (selectionMode === 'contiguous' && selectedSeatObjects.length > 0) {
        if (clamped < selectedSeatObjects.length) {
          commitSeats(selectedSeatObjects.slice(0, clamped));
        } else if (clamped > selectedSeatObjects.length) {
          const anchor = selectedSeatObjects[0];
          const expanded = resolveGroupForAnchor(seatList, rowOrder, aisles, anchor, clamped);
          if (expanded.length > 0) {
            commitSeats(expanded);
          }
        }
      }
    },
    [
      safeMin,
      safeMax,
      ticketCount,
      onTicketCountChange,
      selectionMode,
      selectedSeatObjects,
      commitSeats,
      seatList,
      rowOrder,
      aisles,
    ],
  );

  // Determine live hover preview group when hovering any available seat
  const previewSeats = useMemo(() => {
    if (!hoveredSeatId || disabled) return [];
    const anchor = seatById.get(hoveredSeatId);
    if (!anchor || anchor.status === 'taken') return [];
    if (selectionMode === 'individual') {
      return [anchor];
    }
    return resolveGroupForAnchor(seatList, rowOrder, aisles, anchor, currentTicketCount);
  }, [hoveredSeatId, disabled, seatById, selectionMode, seatList, rowOrder, aisles, currentTicketCount]);

  const previewSet = useMemo(() => new Set(previewSeats.map((s) => s.id)), [previewSeats]);

  // Anchor the floating pill tooltip to the top row & visual horizontal center of the hovered group
  const tooltipInfo = useMemo(() => {
    if (previewSeats.length === 0) return null;
    const orderedRows = previewSeats
      .map((s) => s.row)
      .sort((a, b) => rowOrder.indexOf(a) - rowOrder.indexOf(b));
    const targetRow = orderedRows[0];
    const rowPreview = previewSeats.filter((s) => s.row === targetRow);

    // Visual track offset (columns 1..maxCol plus aisle spacers)
    const totalTracks = maxCol + aisles.length;
    const visualPos = (col: number) => col - 0.5 + aisles.filter((a) => col > a).length;
    const firstCol = Math.min(...rowPreview.map((s) => s.number));
    const lastCol = Math.max(...rowPreview.map((s) => s.number));
    const centerRatio = ((visualPos(firstCol) + visualPos(lastCol)) / 2) / Math.max(totalTracks, 1);

    return {
      row: targetRow,
      label: formatTooltip(previewSeats, rowOrder),
      leftPct: clamp(centerRatio * 100, 16, 84),
    };
  }, [previewSeats, rowOrder, maxCol, aisles]);

  const handleSeatClick = (seat: TicketSeat) => {
    if (disabled || seat.status === 'taken' || bookingPending) return;
    setBookingError(null);

    if (selectionMode === 'individual') {
      const exists = selectedSet.has(seat.id);
      let next: TicketSeat[];
      if (exists) {
        next = selectedSeatObjects.filter((s) => s.id !== seat.id);
      } else {
        if (selectedSeatObjects.length >= safeMax) {
          next = [...selectedSeatObjects.slice(1), seat];
        } else {
          next = [...selectedSeatObjects, seat];
        }
      }
      commitSeats(next);
      if (next.length >= safeMin && ticketCount === undefined) {
        setInternalTicketCount(clamp(next.length, safeMin, safeMax));
        onTicketCountChange?.(clamp(next.length, safeMin, safeMax));
      }
      return;
    }

    const group = resolveGroupForAnchor(seatList, rowOrder, aisles, seat, currentTicketCount);
    if (group.length === 0) return;

    const sameSelection =
      group.length === selectedSeatObjects.length &&
      group.every((g) => selectedSet.has(g.id));

    if (sameSelection && currentTicketCount === 1) {
      commitSeats([]);
      return;
    }

    commitSeats(group);
  };

  const money = useCallback(
    (amount: number) => (formatPrice ? formatPrice(amount) : `${currency}${amount.toFixed(2)}`),
    [formatPrice, currency],
  );

  const totalPrice = useMemo(
    () => selectedSeatObjects.reduce((sum, s) => sum + (s.price ?? pricePerSeat), 0),
    [selectedSeatObjects, pricePerSeat],
  );

  const summaryParts = useMemo(
    () => formatSeatGroups(selectedSeatObjects, rowOrder),
    [selectedSeatObjects, rowOrder],
  );

  // Price breakdown string (e.g. "3 × €12.00" when uniform, or total count when mixed)
  const unitPricesUniform =
    selectedSeatObjects.length > 0 &&
    selectedSeatObjects.every((s) => (s.price ?? pricePerSeat) === (selectedSeatObjects[0].price ?? pricePerSeat));
  const breakdownLabel =
    selectedSeatObjects.length === 0
      ? `${currentTicketCount} × ${money(pricePerSeat)}`
      : unitPricesUniform
        ? `${selectedSeatObjects.length} × ${money(selectedSeatObjects[0].price ?? pricePerSeat)}`
        : `${selectedSeatObjects.length} seats`;

  const handleBook = async () => {
    if (disabled || bookingPending || selectedSeatObjects.length === 0) return;
    setBookingError(null);
    const payload: TicketBookingSummary = {
      seats: selectedSeatObjects,
      ticketCount: selectedSeatObjects.length,
      totalPrice,
      currency,
      formattedTotal: money(totalPrice),
      formattedSeats: summaryParts.flat,
    };

    setBookingPending(true);
    try {
      await onBook?.(payload);
      if (showConfirmation) {
        const refSeed = selectedSeatObjects.map((s) => s.id).join('');
        let hash = 100;
        for (let i = 0; i < refSeed.length; i += 1) {
          hash = (hash * 31 + refSeed.charCodeAt(i)) % 900;
        }
        setConfirmedBooking({
          ...payload,
          reference: `TKT-${100 + hash}`,
        });
      }
    } catch {
      setBookingError('Could not complete booking. Please try again.');
    } finally {
      setBookingPending(false);
    }
  };

  // Build CSS Grid column tracks: [label] [seats...] [aisle] [seats...] [label]
  const gridTemplateColumns = useMemo(() => {
    const parts: string[] = ['16px'];
    for (let col = 1; col <= maxCol; col += 1) {
      parts.push('minmax(0, 1fr)');
      if (aisles.includes(col)) {
        parts.push('14px');
      }
    }
    parts.push('16px');
    return parts.join(' ');
  }, [maxCol, aisles]);

  const seatsByRowAndCol = useMemo(() => {
    const map = new Map<string, Map<number, TicketSeat>>();
    for (const r of rowOrder) map.set(r, new Map());
    for (const s of seatList) {
      map.get(s.row)?.set(s.number, s);
    }
    return map;
  }, [rowOrder, seatList]);

  // Theme classes
  const cardClasses =
    theme === 'light'
      ? 'bg-white border-black/[0.08] text-[#111113] shadow-[0_2px_8px_rgba(15,15,20,0.04),0_22px_50px_-24px_rgba(15,15,20,0.16)]'
      : theme === 'dark'
        ? 'bg-[#111113] border-white/[0.08] text-[#F4F4F5] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]'
        : 'bg-white border-black/[0.08] text-[#111113] shadow-[0_2px_8px_rgba(15,15,20,0.04),0_22px_50px_-24px_rgba(15,15,20,0.16)] dark:bg-[#111113] dark:border-white/[0.08] dark:text-[#F4F4F5] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]';

  const mutedText =
    theme === 'light'
      ? 'text-[#71717A]'
      : theme === 'dark'
        ? 'text-[#71717A]'
        : 'text-[#71717A] dark:text-[#7A7A85]';

  const stepperShellClasses =
    theme === 'light'
      ? 'bg-[#F4F4F5] border-black/[0.07] text-[#111113]'
      : theme === 'dark'
        ? 'bg-[#1A1A1E] border-white/[0.08] text-[#F4F4F5]'
        : 'bg-[#F4F4F5] border-black/[0.07] text-[#111113] dark:bg-[#1A1A1E] dark:border-white/[0.08] dark:text-[#F4F4F5]';

  const stepperBtnClasses =
    theme === 'light'
      ? 'bg-white border-black/[0.07] text-[#27272A] hover:bg-[#E4E4E7]'
      : theme === 'dark'
        ? 'bg-[#25252A] border-white/[0.07] text-[#E4E4E7] hover:bg-[#323238]'
        : 'bg-white border-black/[0.07] text-[#27272A] hover:bg-[#E4E4E7] dark:bg-[#25252A] dark:border-white/[0.07] dark:text-[#E4E4E7] dark:hover:bg-[#323238]';

  const dividerClass =
    theme === 'light'
      ? 'border-black/[0.08]'
      : theme === 'dark'
        ? 'border-white/[0.08]'
        : 'border-black/[0.08] dark:border-white/[0.08]';

  const tooltipClasses =
    theme === 'light'
      ? 'bg-[#111113] text-white shadow-[0_8px_20px_rgba(15,15,20,0.22)]'
      : theme === 'dark'
        ? 'bg-white text-[#111113] shadow-[0_8px_20px_rgba(0,0,0,0.5)]'
        : 'bg-[#111113] text-white shadow-[0_8px_20px_rgba(15,15,20,0.22)] dark:bg-white dark:text-[#111113] dark:shadow-[0_8px_20px_rgba(0,0,0,0.5)]';

  const ctaClasses =
    theme === 'light'
      ? 'bg-[#111113] text-white hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#A1A1AA]'
      : theme === 'dark'
        ? 'bg-[#D4D4D8] text-[#09090B] hover:bg-[#E4E4E7] disabled:bg-[#27272A] disabled:text-[#52525B]'
        : 'bg-[#111113] text-white hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#A1A1AA] dark:bg-[#D4D4D8] dark:text-[#09090B] dark:hover:bg-[#E4E4E7] dark:disabled:bg-[#27272A] dark:disabled:text-[#52525B]';

  const confirmSurfaceClasses =
    theme === 'light'
      ? 'bg-[#F8F8FA] border-black/[0.07]'
      : theme === 'dark'
        ? 'bg-[#18181C] border-white/[0.08]'
        : 'bg-[#F8F8FA] border-black/[0.07] dark:bg-[#18181C] dark:border-white/[0.08]';

  const freeLabel = legendLabels?.free ?? 'Free';
  const takenLabel = legendLabels?.taken ?? 'Taken';
  const yoursLabel = legendLabels?.yours ?? 'Yours';

  const previewBg = hexToRgba(accentColor, isDark ? 0.2 : 0.14);
  const previewBorder = accentColor;
  const selectedLip = hexToRgba(accentColor, 0.72);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`${title} ticket booking`}
      className={cx(
        'relative mx-auto w-full max-w-[460px] select-none rounded-[26px] border p-5 font-sans antialiased transition-colors duration-200 sm:p-6',
        cardClasses,
        disabled && 'opacity-65',
        className,
      )}
      style={style}
      {...rest}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold tracking-tight leading-snug sm:text-[19px]">
            {title}
          </h3>
          {subtitle && (
            <p className={cx('mt-0.5 truncate text-xs sm:text-[12.5px]', mutedText)}>
              {subtitle}
            </p>
          )}
        </div>

        {showTicketStepper && !confirmedBooking && (
          <div
            role="group"
            aria-label="Ticket quantity"
            className={cx(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full border p-1',
              stepperShellClasses,
            )}
          >
            <motion.button
              type="button"
              disabled={disabled || bookingPending || currentTicketCount <= safeMin}
              aria-label="Decrease ticket count"
              onClick={() => commitTicketCount(currentTicketCount - 1)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              className={cx(
                'grid h-7 w-7 place-items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                stepperBtnClasses,
                'cursor-pointer disabled:cursor-not-allowed disabled:opacity-40',
              )}
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </motion.button>

            <span className="min-w-[68px] text-center text-xs font-medium tabular-nums sm:text-[13px]">
              {currentTicketCount} {currentTicketCount === 1 ? 'ticket' : 'tickets'}
            </span>

            <motion.button
              type="button"
              disabled={disabled || bookingPending || currentTicketCount >= safeMax}
              aria-label="Increase ticket count"
              onClick={() => commitTicketCount(currentTicketCount + 1)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              className={cx(
                'grid h-7 w-7 place-items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                stepperBtnClasses,
                'cursor-pointer disabled:cursor-not-allowed disabled:opacity-40',
              )}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </motion.button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {confirmedBooking ? (
          <motion.div
            key="confirmed"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="mt-6"
          >
            <div className={cx('rounded-2xl border p-5', confirmSurfaceClasses)}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 place-items-center rounded-full text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Check className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Seats confirmed</p>
                    <p className={cx('text-[11px] font-sans tabular-nums', mutedText)}>
                      Ref {confirmedBooking.reference}
                    </p>
                  </div>
                </div>
                <span className="text-base font-semibold tabular-nums">
                  {confirmedBooking.formattedTotal}
                </span>
              </div>

              <div className={cx('my-4 border-t border-dashed', dividerClass)} />

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className={cx('block text-[10px] uppercase tracking-wider', mutedText)}>
                    Seats ({confirmedBooking.ticketCount})
                  </span>
                  <span className="mt-0.5 block font-medium">{confirmedBooking.formattedSeats}</span>
                </div>
                <div className="text-right">
                  <span className={cx('block text-[10px] uppercase tracking-wider', mutedText)}>
                    Show
                  </span>
                  <span className="mt-0.5 block truncate font-medium">{title}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className={cx(
                'mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                stepperShellClasses,
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Modify seats
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="selector"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          >
            {/* Curved Screen Arc */}
            {showScreen && (
              <div className="mt-5 flex flex-col items-center">
                <svg
                  viewBox="0 0 320 22"
                  className="h-5 w-[84%] overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${uid}-screen-glow`} x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isDark ? '#FFFFFF' : '#111113'}
                        stopOpacity={isDark ? '0.10' : '0.07'}
                      />
                      <stop
                        offset="100%"
                        stopColor={isDark ? '#FFFFFF' : '#111113'}
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 10 14 Q 160 2 310 14 L 296 22 Q 160 12 24 22 Z"
                    fill={`url(#${uid}-screen-glow)`}
                  />
                  <path
                    d="M 10 14 Q 160 2 310 14"
                    fill="none"
                    stroke={isDark ? 'rgba(255,255,255,0.48)' : 'rgba(17,17,19,0.28)'}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                {screenLabel && (
                  <span
                    className={cx(
                      'mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.22em]',
                      mutedText,
                    )}
                  >
                    {screenLabel}
                  </span>
                )}
              </div>
            )}

            {/* Seat Matrix */}
            <div
              role="grid"
              aria-label="Seat map"
              onMouseLeave={() => setHoveredSeatId(null)}
              className="mt-4 flex flex-col gap-2"
            >
              {rowOrder.map((row) => {
                const colMap = seatsByRowAndCol.get(row);
                const rowHasTooltip = tooltipInfo?.row === row;

                return (
                  <div
                    key={row}
                    role="row"
                    className="relative grid items-center gap-x-[4px] sm:gap-x-[5px]"
                    style={{ gridTemplateColumns }}
                  >
                    {/* Floating Group Preview Tooltip */}
                    <AnimatePresence>
                      {rowHasTooltip && tooltipInfo && (
                        <motion.div
                          key={tooltipInfo.label}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 4, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 2, scale: 0.96 }}
                          transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                          style={{ left: `${tooltipInfo.leftPct}%` }}
                          className={cx(
                            'pointer-events-none absolute bottom-full z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold tracking-tight',
                            tooltipClasses,
                          )}
                        >
                          {tooltipInfo.label}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Left row label */}
                    <span
                      aria-hidden="true"
                      className={cx('text-center text-[10px] font-medium', mutedText)}
                    >
                      {row}
                    </span>

                    {/* Seat cells + aisle gaps */}
                    {Array.from({ length: maxCol }, (_, idx) => {
                      const colNum = idx + 1;
                      const seat = colMap?.get(colNum);
                      const hasAisleAfter = aisles.includes(colNum);

                      if (!seat) {
                        return (
                          <React.Fragment key={`${row}-empty-${colNum}`}>
                            <span aria-hidden="true" className="aspect-square w-full" />
                            {hasAisleAfter && <span aria-hidden="true" />}
                          </React.Fragment>
                        );
                      }

                      const isTaken = seat.status === 'taken';
                      const isSelected = selectedSet.has(seat.id);
                      const isPreview = previewSet.has(seat.id);
                      const showNumber = isSelected || isPreview;

                      const seatAriaStatus = isTaken
                        ? 'Taken'
                        : isSelected
                          ? 'Selected'
                          : 'Available';

                      return (
                        <React.Fragment key={seat.id}>
                          <div className="flex flex-col items-center gap-[2.5px]">
                            <motion.button
                              type="button"
                              disabled={disabled || isTaken || bookingPending}
                              aria-label={`Row ${seat.row}, Seat ${seat.number}${seat.tier ? `, ${seat.tier}` : ''}, ${seatAriaStatus}`}
                              aria-pressed={isSelected}
                              onMouseEnter={() => {
                                if (!isTaken) setHoveredSeatId(seat.id);
                              }}
                              onFocus={() => {
                                if (!isTaken) setHoveredSeatId(seat.id);
                              }}
                              onBlur={() => setHoveredSeatId(null)}
                              onClick={() => handleSeatClick(seat)}
                              whileTap={
                                prefersReducedMotion || disabled || isTaken
                                  ? undefined
                                  : { scale: 0.9 }
                              }
                              className={cx(
                                'relative grid aspect-square w-full max-w-[28px] place-items-center rounded-[5px] border text-[10px] font-semibold tabular-nums transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/80 dark:focus-visible:ring-white/60 sm:rounded-[6px] sm:text-[11px]',
                                isTaken
                                  ? isDark
                                    ? 'cursor-not-allowed border-[#27272C] bg-[#27272C] text-transparent'
                                    : 'cursor-not-allowed border-[#E4E4E7] bg-[#E4E4E7] text-transparent'
                                  : isSelected
                                    ? 'cursor-pointer text-white'
                                    : isPreview
                                      ? 'cursor-pointer'
                                      : isDark
                                        ? 'cursor-pointer border-white/[0.17] bg-transparent text-transparent hover:border-white/40'
                                        : 'cursor-pointer border-black/[0.18] bg-white text-transparent hover:border-black/40',
                              )}
                              style={
                                isSelected
                                  ? {
                                      backgroundColor: accentColor,
                                      borderColor: accentColor,
                                      color: '#FFFFFF',
                                    }
                                  : isPreview
                                    ? {
                                        backgroundColor: previewBg,
                                        borderColor: previewBorder,
                                        color: isDark ? '#FFFFFF' : accentColor,
                                      }
                                    : undefined
                              }
                            >
                              {showNumber && <span>{seat.number}</span>}
                            </motion.button>

                            {/* Chair base cushion bar */}
                            <span
                              aria-hidden="true"
                              className="h-[2px] w-[72%] rounded-full transition-colors duration-150"
                              style={{
                                backgroundColor: isTaken
                                  ? isDark
                                    ? '#27272C'
                                    : '#D4D4D8'
                                  : isSelected
                                    ? selectedLip
                                    : isPreview
                                      ? accentColor
                                      : isDark
                                        ? 'rgba(255,255,255,0.16)'
                                        : 'rgba(17,17,19,0.18)',
                              }}
                            />
                          </div>
                          {hasAisleAfter && <span aria-hidden="true" />}
                        </React.Fragment>
                      );
                    })}

                    {/* Right row label */}
                    <span
                      aria-hidden="true"
                      className={cx('text-center text-[10px] font-medium', mutedText)}
                    >
                      {row}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            {showLegend && (
              <div className={cx('mt-5 flex items-center justify-center gap-5 text-[11.5px]', mutedText)}>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cx(
                      'h-3 w-3 rounded-[3.5px] border',
                      isDark ? 'border-white/25 bg-transparent' : 'border-black/25 bg-white',
                    )}
                  />
                  {freeLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cx(
                      'h-3 w-3 rounded-[3.5px]',
                      isDark ? 'bg-[#27272C]' : 'bg-[#E4E4E7]',
                    )}
                  />
                  {takenLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-[3.5px]"
                    style={{ backgroundColor: accentColor }}
                  />
                  {yoursLabel}
                </span>
              </div>
            )}

            {/* Divider + Summary + Book CTA */}
            <div className={cx('mt-4 border-t pt-4', dividerClass)}>
              <div className="flex items-baseline justify-between gap-3 text-xs sm:text-[13px]">
                <p className="min-w-0 truncate">
                  <span className="font-semibold">{summaryParts.primary}</span>
                  {summaryParts.secondary && (
                    <span className={cx('ml-1', mutedText)}>{summaryParts.secondary}</span>
                  )}
                </p>
                <span className={cx('shrink-0 font-medium tabular-nums', mutedText)}>
                  {breakdownLabel}
                </span>
              </div>

              {bookingError && (
                <p role="alert" aria-live="polite" className="mt-2 text-xs text-rose-500">
                  {bookingError}
                </p>
              )}

              <motion.button
                type="button"
                disabled={disabled || bookingPending || selectedSeatObjects.length === 0}
                onClick={handleBook}
                whileTap={
                  prefersReducedMotion || disabled || bookingPending || selectedSeatObjects.length === 0
                    ? undefined
                    : { scale: 0.985 }
                }
                className={cx(
                  'mt-3.5 flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 sm:h-12',
                  ctaClasses,
                  'cursor-pointer disabled:cursor-not-allowed',
                )}
              >
                {bookingPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Booking…</span>
                  </>
                ) : selectedSeatObjects.length === 0 ? (
                  <span>
                    Select {currentTicketCount} {currentTicketCount === 1 ? 'seat' : 'seats'}
                  </span>
                ) : (
                  <span className="tabular-nums">
                    {ctaLabel} · {money(totalPrice)}
                  </span>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TicketBooking;
