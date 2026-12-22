"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "../../lib/utils";

export interface KanbanColumn {
  id: string;
  title: string;
  /** Any CSS color for the dot beside the title. */
  color?: string;
  /** Work-in-progress limit. The count turns red when it is exceeded. */
  limit?: number;
}

export interface KanbanCard {
  id: string;
  columnId: string;
  title: string;
  description?: string;
  tags?: string[];
}

export interface KanbanMove {
  cardId: string;
  from: string;
  to: string;
  /** Position in the destination column. */
  index: number;
}

export interface KanbanBoardProps<T extends KanbanCard = KanbanCard> {
  columns: KanbanColumn[];
  /** Cards in display order; `columnId` places each one. */
  cards?: T[];
  defaultCards?: T[];
  onCardsChange?: (cards: T[]) => void;
  onCardMove?: (move: KanbanMove) => void;
  /** Shows an add button in every column header. */
  onAddCard?: (columnId: string) => void;
  /** Replaces the card's content. The surface and dragging stay in place. */
  renderCard?: (card: T) => React.ReactNode;
  emptyText?: string;
  className?: string;
  /** Class for each column; sets its minimum width, e.g. `min-w-72`. */
  columnClassName?: string;
  "aria-label"?: string;
}

interface Lift {
  id: string;
  mode: "pointer" | "keyboard";
  col: string;
  index: number;
  from: { col: string; index: number };
  width: number;
  height: number;
}

const settle = { type: "spring", stiffness: 520, damping: 42, mass: 0.8 } as const;
const LONG_PRESS = 200;
const EDGE = 48;

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** Moves a card to `index` within `col`, leaving the order of all other cards alone. */
function moveCard<T extends KanbanCard>(cards: T[], id: string, col: string, index: number): T[] {
  const card = cards.find((c) => c.id === id);
  if (!card) return cards;
  const rest = cards.filter((c) => c.id !== id);
  const siblings = rest.filter((c) => c.columnId === col);
  const before = siblings[index];
  const last = siblings[siblings.length - 1];
  const at = before ? rest.indexOf(before) : last ? rest.indexOf(last) + 1 : rest.length;
  return [...rest.slice(0, at), { ...card, columnId: col }, ...rest.slice(at)];
}

export function KanbanBoard<T extends KanbanCard = KanbanCard>({
  columns,
  cards: controlled,
  defaultCards,
  onCardsChange,
  onCardMove,
  onAddCard,
  renderCard,
  emptyText = "Drop cards here",
  className,
  columnClassName,
  "aria-label": ariaLabel = "Kanban board",
}: KanbanBoardProps<T>) {
  const [internal, setInternal] = React.useState<T[]>(defaultCards ?? []);
  const cards = controlled ?? internal;
  const reduced = useReducedMotion();
  const hintId = React.useId();

  const [lift, setLiftState] = React.useState<Lift | null>(null);
  const [message, setMessage] = React.useState("");
  const liftRef = React.useRef<Lift | null>(null);
  const setLift = React.useCallback((next: Lift | null) => {
    liftRef.current = next;
    setLiftState(next);
  }, []);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const boardRef = React.useRef<HTMLDivElement>(null);
  const listRefs = React.useRef(new Map<string, HTMLElement>());
  const cardRefs = React.useRef(new Map<string, HTMLElement>());
  const cleanupRef = React.useRef<(() => void) | null>(null);
  const settlingRef = React.useRef(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // the lifted card leans into the direction it is thrown
  const lean = useTransform(useVelocity(x), [-1200, 1200], [-7, 7], { clamp: true });
  const rotate = useSpring(lean, { stiffness: 300, damping: 26 });

  // what is on screen: the real order, with the lifted card at its preview position
  const lists = React.useMemo(() => {
    const map = new Map<string, T[]>(
      columns.map((c) => [c.id, cards.filter((card) => card.columnId === c.id && card.id !== lift?.id)])
    );
    const card = lift && cards.find((c) => c.id === lift.id);
    if (card) map.get(lift.col)?.splice(lift.index, 0, card);
    return map;
  }, [columns, cards, lift]);

  // pointer handlers outlive a render, so they read the latest values from here
  const latest = React.useRef({ cards, columns, onCardsChange, onCardMove, controlled });
  useIsoLayoutEffect(() => {
    latest.current = { cards, columns, onCardsChange, onCardMove, controlled };
  });

  React.useEffect(() => () => cleanupRef.current?.(), []);

  const titleOf = (id: string) => columns.find((c) => c.id === id)?.title ?? id;
  const describe = (l: Lift) => `${titleOf(l.col)}, position ${l.index + 1}`;

  const commit = () => {
    const l = liftRef.current;
    if (!l) return;
    setLift(null);
    const { cards: current, controlled: isControlled, onCardsChange: change, onCardMove: moved } = latest.current;
    const title = current.find((c) => c.id === l.id)?.title ?? "Card";
    setMessage(`${title} dropped in ${describe(l)}.`);
    if (l.col === l.from.col && l.index === l.from.index) return;
    const next = moveCard(current, l.id, l.col, l.index);
    if (isControlled === undefined) setInternal(next);
    change?.(next);
    moved?.({ cardId: l.id, from: l.from.col, to: l.col, index: l.index });
  };

  const place = (col: string, index: number) => {
    const l = liftRef.current;
    if (l && (l.col !== col || l.index !== index)) setLift({ ...l, col, index });
  };

  const locate = (card: T) => ({
    col: card.columnId,
    index: cards.filter((c) => c.columnId === card.columnId).indexOf(card),
  });

  /* ---------------------------------------------------------------- pointer */

  const startPress = (e: React.PointerEvent<HTMLElement>, card: T) => {
    if (e.button !== 0 || !e.isPrimary || settlingRef.current) return;
    if ((e.target as HTMLElement).closest("a, button, input, textarea, select, [data-no-drag]")) return;
    if (liftRef.current) commit();
    cleanupRef.current?.();

    const target = e.target as HTMLElement;
    const el = e.currentTarget;
    const { pointerId } = e;
    const touch = e.pointerType !== "mouse";
    const origin = { x: e.clientX, y: e.clientY };
    const pointer = { ...origin };
    const grab = { x: 0, y: 0 };
    let active = false;
    let frame = 0;
    let timer = 0;

    const track = () => {
      const root = rootRef.current?.getBoundingClientRect();
      const l = liftRef.current;
      if (!root || !l) return;
      x.set(pointer.x - grab.x - root.left);
      y.set(pointer.y - grab.y - root.top);

      // scroll the board sideways, and the hovered column up or down, near their edges
      const board = boardRef.current;
      if (board) {
        const r = board.getBoundingClientRect();
        if (pointer.x > r.right - EDGE) board.scrollLeft += 10;
        else if (pointer.x < r.left + EDGE) board.scrollLeft -= 10;
      }

      let col = l.col;
      let best = Infinity;
      for (const column of latest.current.columns) {
        const r = listRefs.current.get(column.id)?.getBoundingClientRect();
        if (!r) continue;
        const distance = Math.max(r.left - pointer.x, pointer.x - r.right, 0);
        if (distance < best) {
          best = distance;
          col = column.id;
        }
      }

      const list = listRefs.current.get(col);
      if (!list) return;
      const r = list.getBoundingClientRect();
      if (list.scrollHeight > list.clientHeight) {
        if (pointer.y > r.bottom - EDGE) list.scrollTop += 8;
        else if (pointer.y < r.top + EDGE) list.scrollTop -= 8;
      }

      // offsetTop ignores transforms, so cards that are mid-animation do not confuse the target
      const center = pointer.y - grab.y + l.height / 2 - r.top + list.scrollTop;
      const others = latest.current.cards.filter((c) => c.columnId === col && c.id !== l.id);
      let index = 0;
      for (const other of others) {
        const item = cardRefs.current.get(other.id)?.parentElement;
        if (item && center > item.offsetTop + item.offsetHeight / 2) index++;
      }
      place(col, index);
    };

    const loop = () => {
      track();
      frame = requestAnimationFrame(loop);
    };

    const activate = () => {
      active = true;
      window.clearTimeout(timer);
      const rect = el.getBoundingClientRect();
      const root = rootRef.current!.getBoundingClientRect();
      grab.x = origin.x - rect.left;
      grab.y = origin.y - rect.top;
      x.jump(rect.left - root.left);
      y.jump(rect.top - root.top);
      const from = locate(card);
      setLift({ id: card.id, mode: "pointer", ...from, from, width: rect.width, height: rect.height });
      setMessage("");
      // the original element may unmount when it changes column; the root never does
      rootRef.current?.setPointerCapture(pointerId);
      frame = requestAnimationFrame(loop);
    };

    const cleanup = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
      target.removeEventListener("touchmove", onTouchMove);
      cleanupRef.current = null;
    };

    const finish = async (cancelled: boolean) => {
      cleanup();
      const l = liftRef.current;
      if (!active || !l) return;
      settlingRef.current = true;
      if (cancelled) flushSync(() => setLift({ ...l, ...l.from }));
      const { col, id } = liftRef.current!;
      const list = listRefs.current.get(col);
      const slot = cardRefs.current.get(id)?.parentElement;
      const root = rootRef.current;
      if (list && slot && root && !reduced) {
        const a = list.getBoundingClientRect();
        const b = root.getBoundingClientRect();
        await Promise.all([
          animate(x, a.left - b.left + slot.offsetLeft, settle),
          animate(y, a.top - b.top + slot.offsetTop - list.scrollTop, settle),
        ]);
      }
      settlingRef.current = false;
      commit();
    };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      if (active) return;
      const moved = Math.hypot(pointer.x - origin.x, pointer.y - origin.y);
      if (touch) {
        if (moved > 8) cleanup(); // scrolling, not picking up
      } else if (moved > 4) activate();
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (active) track();
      void finish(false);
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId === pointerId) void finish(true);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape" || !active) return;
      ev.preventDefault();
      ev.stopPropagation();
      void finish(true);
    };
    const onTouchMove = (ev: TouchEvent) => {
      if (active) ev.preventDefault();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
    target.addEventListener("touchmove", onTouchMove, { passive: false });
    if (touch) timer = window.setTimeout(activate, LONG_PRESS);
    cleanupRef.current = cleanup;
  };

  /* --------------------------------------------------------------- keyboard */

  const onCardKeyDown = (e: React.KeyboardEvent<HTMLElement>, card: T) => {
    if (e.target !== e.currentTarget || settlingRef.current) return;
    const l = liftRef.current;

    if (!l) {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      const from = locate(card);
      const next: Lift = { id: card.id, mode: "keyboard", ...from, from, width: 0, height: 0 };
      setLift(next);
      setMessage(`${card.title} picked up. ${describe(next)}.`);
      return;
    }
    if (l.mode !== "keyboard" || l.id !== card.id) return;

    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Tab") {
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setLift(null);
      setMessage(`Move cancelled. ${card.title} is back in ${titleOf(l.from.col)}.`);
    } else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      const countIn = (col: string) => cards.filter((c) => c.columnId === col && c.id !== l.id).length;
      let { col, index } = l;
      if (e.key === "ArrowUp") index = Math.max(0, index - 1);
      else if (e.key === "ArrowDown") index = Math.min(countIn(col), index + 1);
      else {
        const at = columns.findIndex((c) => c.id === col) + (e.key === "ArrowRight" ? 1 : -1);
        if (!columns[at]) return;
        col = columns[at].id;
        index = Math.min(index, countIn(col));
      }
      place(col, index);
      setMessage(describe(liftRef.current!));
    }
  };

  // changing column remounts the card, so hand focus to the new element
  const keyboardLift = lift?.mode === "keyboard" ? lift : null;
  useIsoLayoutEffect(() => {
    if (!keyboardLift) return;
    const el = cardRefs.current.get(keyboardLift.id);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [keyboardLift]);

  const dragged = lift?.mode === "pointer" ? cards.find((c) => c.id === lift.id) : undefined;
  const content = (card: T) => (renderCard ? renderCard(card) : <DefaultCard card={card} />);

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={ariaLabel}
      onPointerDownCapture={() => {
        if (liftRef.current?.mode === "keyboard") commit();
      }}
      className={cn("relative w-full text-left", dragged && "cursor-grabbing select-none", className)}
    >
      <motion.div ref={boardRef} layoutScroll className="flex items-start gap-3 overflow-x-auto overscroll-x-contain pb-2">
        {columns.map((column) => {
          const items = lists.get(column.id) ?? [];
          const over = column.limit !== undefined && items.length > column.limit;
          return (
            <section
              key={column.id}
              aria-label={column.title}
              className={cn(
                "flex min-w-60 flex-1 flex-col rounded-xl bg-neutral-950/[0.05] transition-colors dark:bg-white/[0.05]",
                lift?.col === column.id && "bg-neutral-950/[0.09] dark:bg-white/[0.09]",
                columnClassName
              )}
            >
              <header className="flex h-11 items-center gap-2 pl-3.5 pr-2">
                {column.color && (
                  <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ backgroundColor: column.color }} />
                )}
                <h3 className="min-w-0 truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {column.title}
                </h3>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    over ? "font-medium text-red-600 dark:text-red-400" : "text-neutral-500 dark:text-neutral-400"
                  )}
                >
                  {items.length}
                  {column.limit !== undefined && `/${column.limit}`}
                  {over && <span className="sr-only"> over limit</span>}
                </span>
                {onAddCard && (
                  <button
                    type="button"
                    aria-label={`Add card to ${column.title}`}
                    onClick={() => onAddCard(column.id)}
                    className="ml-auto grid size-7 place-items-center rounded-md text-neutral-500 outline-none transition-colors hover:bg-neutral-200 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                  >
                    <Plus className="size-4" />
                  </button>
                )}
              </header>

              <motion.ul
                layoutScroll
                ref={(el) => {
                  if (el) listRefs.current.set(column.id, el);
                  else listRefs.current.delete(column.id);
                }}
                className="relative m-0 flex max-h-[28rem] min-h-24 list-none flex-col gap-2 overflow-y-auto p-2 pt-0.5"
              >
                {items.map((card) => {
                  const isLifted = lift?.id === card.id;
                  const isSlot = isLifted && lift.mode === "pointer";
                  return (
                    <motion.li
                      key={card.id}
                      layout={isSlot || reduced ? false : "position"}
                      layoutDependency={lists}
                      transition={settle}
                      className="relative m-0 shrink-0"
                    >
                      <div
                        ref={(el) => {
                          if (el) cardRefs.current.set(card.id, el);
                          else cardRefs.current.delete(card.id);
                        }}
                        role="group"
                        tabIndex={0}
                        aria-roledescription="draggable card"
                        aria-label={card.title}
                        aria-describedby={hintId}
                        onPointerDown={(e) => startPress(e, card)}
                        onKeyDown={(e) => onCardKeyDown(e, card)}
                        onContextMenu={(e) => liftRef.current && e.preventDefault()}
                        className={cn(
                          surface,
                          "cursor-grab touch-manipulation select-none outline-none transition-[border-color,box-shadow] [-webkit-touch-callout:none] hover:border-neutral-300 focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:hover:border-neutral-700",
                          isSlot && "invisible",
                          isLifted &&
                            !isSlot &&
                            "border-neutral-900 shadow-lg shadow-neutral-900/10 hover:border-neutral-900 dark:border-neutral-100 dark:hover:border-neutral-100"
                        )}
                      >
                        {content(card)}
                      </div>
                      {isSlot && (
                        <span
                          aria-hidden
                          className="absolute inset-0 rounded-lg border border-dashed border-neutral-400 dark:border-neutral-600"
                        />
                      )}
                    </motion.li>
                  );
                })}
                {items.length === 0 && (
                  <li className="grid min-h-20 place-items-center rounded-lg border border-dashed border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
                    {emptyText}
                  </li>
                )}
              </motion.ul>
            </section>
          );
        })}
      </motion.div>

      {dragged && lift && (
        <motion.div
          aria-hidden
          style={{ x, y, rotate: reduced ? 0 : rotate, width: lift.width }}
          className="pointer-events-none absolute left-0 top-0 z-50"
        >
          <motion.div
            initial={{ scale: 1 }}
            animate={{ scale: reduced ? 1 : 1.03 }}
            transition={settle}
            className={cn(surface, "shadow-xl shadow-neutral-900/15 dark:border-neutral-700 dark:shadow-black/50")}
          >
            {content(dragged)}
          </motion.div>
        </motion.div>
      )}

      <span id={hintId} className="sr-only">
        Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.
      </span>
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
}

const surface =
  "rounded-lg border border-neutral-200 bg-white p-3 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100";

function DefaultCard({ card }: { card: KanbanCard }) {
  return (
    <>
      <p className="m-0 text-sm leading-snug">{card.title}</p>
      {card.description && (
        <p className="m-0 mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">{card.description}</p>
      )}
      {card.tags && card.tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {card.tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
