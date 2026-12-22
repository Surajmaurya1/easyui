"use client";

import * as React from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";
import { cn } from "../../lib/utils";

export interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  keywords?: string[];
  /** Cannot be toggled. If it is already selected, its chip is locked in place. */
  disabled?: boolean;
}

export interface MultiSelectProps {
  options?: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Let people add values that are not in `options` (tags input). */
  creatable?: boolean;
  /** Maximum number of selected values. */
  max?: number;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  /** Submits one hidden field per value, so it works in a plain form. */
  name?: string;
  /** Id of the text input, for a `<label htmlFor>`. */
  id?: string;
  className?: string;
  "aria-label"?: string;
}

type Row =
  | { kind: "option"; key: string; option: MultiSelectOption }
  | { kind: "create"; key: string; label: string };

const spring = { type: "spring", stiffness: 520, damping: 40, mass: 0.6 } as const;
const POPOVER_HEIGHT = 320;
const NO_OPTIONS: MultiSelectOption[] = [];

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const matches = (o: MultiSelectOption, q: string) =>
  !q || [o.label, o.description, ...(o.keywords ?? [])].some((s) => s?.toLowerCase().includes(q));

/** Vertical space the popover can use: the viewport minus any ancestor that clips it. */
function visibleBounds(el: HTMLElement) {
  let top = 0;
  let bottom = window.innerHeight;
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (getComputedStyle(p).overflowY === "visible") continue;
    const rect = p.getBoundingClientRect();
    top = Math.max(top, rect.top);
    bottom = Math.min(bottom, rect.bottom);
  }
  return { top, bottom };
}

export function MultiSelect({
  options = NO_OPTIONS,
  value,
  defaultValue = [],
  onValueChange,
  creatable = false,
  max,
  placeholder = "Select…",
  emptyText = "No results.",
  disabled = false,
  name,
  id,
  className,
  "aria-label": ariaLabel,
}: MultiSelectProps) {
  const [internal, setInternal] = React.useState<string[]>(defaultValue);
  const selected = value ?? internal;

  const [open, setOpen] = React.useState(false);
  const [side, setSide] = React.useState<"top" | "bottom">("bottom");
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  // chip reached with ArrowLeft / Backspace; the next Backspace removes it
  const [armed, setArmed] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState("");
  const [box, setBox] = React.useState<{ y: number; h: number } | null>(null);
  const [fieldHeight, setFieldHeight] = React.useState<number>();

  const rootRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const rowRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const byKeyboard = React.useRef(false);
  const listId = React.useId();

  const atMax = max !== undefined && selected.length >= max;
  const optionOf = (v: string) => options.find((o) => o.value === v);
  const labelOf = (v: string) => optionOf(v)?.label ?? v;
  const isLocked = (v: string) => Boolean(optionOf(v)?.disabled);
  const hasRemovable = selected.some((v) => !isLocked(v));

  const text = query.trim();
  const q = text.toLowerCase();
  const canCreate =
    creatable &&
    !atMax &&
    text !== "" &&
    !options.some((o) => same(o.label, text)) &&
    !selected.some((v) => same(v, text));

  const rows = React.useMemo<Row[]>(() => {
    const list: Row[] = options
      .filter((o) => matches(o, q))
      .map((option) => ({ kind: "option", key: option.value, option }));
    if (canCreate) list.push({ kind: "create", key: "__create", label: text });
    return list;
  }, [options, q, canCreate, text]);

  const isRowDisabled = (row: Row) =>
    row.kind === "option" && (Boolean(row.option.disabled) || (atMax && !selected.includes(row.option.value)));

  // a pure tags input (no options) has nothing to list until something is typed
  const showList = open && !disabled && (options.length > 0 || rows.length > 0);

  const commit = (next: string[], message: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    setStatus(message);
    setArmed(null);
  };

  const remove = (v: string) => {
    if (isLocked(v)) return;
    commit(
      selected.filter((s) => s !== v),
      `${labelOf(v)} removed`
    );
  };

  const clear = () => {
    commit(selected.filter(isLocked), "Selection cleared");
    inputRef.current?.focus();
  };

  const updateQuery = (next: string) => {
    setQuery(next);
    setActive(0);
    setArmed(null);
  };

  const close = React.useCallback(() => {
    setOpen(false);
    setArmed(null);
  }, []);

  const toggleRow = (row: Row) => {
    if (isRowDisabled(row)) return;
    if (row.kind === "create") {
      commit([...selected, row.label], `${row.label} added`);
      updateQuery("");
      return;
    }
    const { value: v, label } = row.option;
    if (selected.includes(v)) remove(v);
    else commit([...selected, v], `${label} added`);
    if (query) {
      setQuery("");
      // keep the highlight on the same option once the full list is back
      byKeyboard.current = true;
      setActive(options.findIndex((o) => o.value === v));
    }
  };

  /** Adds typed or pasted values; whatever cannot be added stays in the input. */
  const addTokens = (raw: string) => {
    const next = [...selected];
    const added: string[] = [];
    const rest: string[] = [];
    for (const token of raw.split(/[,\n\r\t]+/).map((t) => t.trim()).filter(Boolean)) {
      const option = options.find((o) => same(o.label, token));
      const v = option?.value ?? token;
      if (next.some((s) => (option ? s === v : same(s, v)))) continue;
      const allowed = option ? !option.disabled : creatable;
      if (!allowed || (max !== undefined && next.length >= max)) {
        rest.push(token);
        continue;
      }
      next.push(v);
      added.push(option?.label ?? token);
    }
    if (added.length) commit(next, `${added.join(", ")} added`);
    updateQuery(rest.join(" "));
    setOpen(true);
  };

  const move = (dir: 1 | -1, from = active) => {
    let i = from;
    for (let n = 0; n < rows.length; n++) {
      i = (i + dir + rows.length) % rows.length;
      if (!isRowDisabled(rows[i])) {
        byKeyboard.current = true;
        setActive(i);
        return;
      }
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const input = e.currentTarget;
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    const armedIndex = armed === null ? -1 : selected.indexOf(armed);

    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp":
        e.preventDefault();
        setArmed(null);
        if (!showList) setOpen(true);
        else move(e.key === "ArrowDown" ? 1 : -1);
        return;
      case "Enter": {
        if (!showList) {
          if (creatable && text) {
            e.preventDefault();
            addTokens(text);
          }
          return;
        }
        e.preventDefault();
        const row = rows[active];
        if (row) toggleRow(row);
        return;
      }
      case "Escape":
        if (armedIndex >= 0) setArmed(null);
        else if (showList) close();
        else return;
        e.stopPropagation();
        return;
      case "ArrowLeft":
        if (!atStart || !selected.length) return;
        e.preventDefault();
        setArmed(selected[armedIndex < 0 ? selected.length - 1 : Math.max(0, armedIndex - 1)]);
        return;
      case "ArrowRight":
        if (armedIndex < 0) return;
        e.preventDefault();
        setArmed(selected[armedIndex + 1] ?? null);
        return;
      case "Backspace":
      case "Delete": {
        if (armedIndex >= 0) {
          e.preventDefault();
          const v = selected[armedIndex];
          if (isLocked(v)) return;
          remove(v);
          // walking through the middle of the chips: stay on the neighbour
          setArmed(selected[armedIndex + 1] ?? null);
        } else if (e.key === "Backspace" && atStart && selected.length) {
          e.preventDefault();
          if (!e.repeat) setArmed(selected[selected.length - 1]);
        }
        return;
      }
    }
  };

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, close]);

  React.useLayoutEffect(() => {
    if (!showList || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const room = visibleBounds(rootRef.current);
    const below = room.bottom - rect.bottom;
    setSide(below < POPOVER_HEIGHT && rect.top - room.top > below ? "top" : "bottom");
  }, [showList]);

  // the field springs to its new height when chips wrap onto another line
  React.useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => setFieldHeight(el.offsetHeight + 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // one highlight that glides to the active row
  React.useLayoutEffect(() => {
    const el = rowRefs.current[active];
    const scroller = scrollRef.current;
    if (!showList || !el || !scroller) {
      setBox(null);
      return;
    }
    setBox({ y: el.offsetTop, h: el.offsetHeight });
    if (byKeyboard.current) {
      byKeyboard.current = false;
      const bottom = el.offsetTop + el.offsetHeight;
      if (el.offsetTop < scroller.scrollTop) scroller.scrollTop = el.offsetTop - 4;
      else if (bottom > scroller.scrollTop + scroller.clientHeight)
        scroller.scrollTop = bottom - scroller.clientHeight + 4;
    }
  }, [active, rows, showList]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        onBlur={(e) => {
          if (e.relatedTarget && !rootRef.current?.contains(e.relatedTarget as Node)) close();
        }}
        className={cn("relative w-80 max-w-full text-left", disabled && "pointer-events-none opacity-50", className)}
      >
        <motion.div
          initial={false}
          animate={fieldHeight === undefined ? undefined : { height: fieldHeight }}
          transition={spring}
          onMouseDown={(e) => {
            // keep focus in the input when chips, buttons or empty space are pressed
            if (e.target !== inputRef.current) e.preventDefault();
          }}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            inputRef.current?.focus();
            setArmed(null);
            setOpen(true);
          }}
          className={cn(
            "cursor-text overflow-hidden rounded-lg border border-neutral-200 bg-white transition-colors hover:border-neutral-300 focus-within:border-neutral-400 focus-within:ring-2 focus-within:ring-neutral-400/30 hover:focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700 dark:focus-within:border-neutral-600 dark:focus-within:ring-neutral-600/40 dark:hover:focus-within:border-neutral-600"
          )}
        >
          <div ref={contentRef} className="flex items-start gap-1 p-[5px]">
            <div className="relative flex min-w-0 flex-1 flex-wrap items-center gap-1">
              <AnimatePresence initial={false} mode="popLayout">
                {selected.map((v) => {
                  const icon = optionOf(v)?.icon;
                  const locked = isLocked(v);
                  return (
                    <motion.span
                      key={v}
                      layout="position"
                      layoutDependency={selected}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
                      transition={spring}
                      className={cn(
                        "inline-flex h-7 max-w-full items-center gap-1.5 rounded-md pl-2 text-[13px] transition-colors",
                        locked ? "pr-2" : "pr-1",
                        armed === v
                          ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                          : "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200"
                      )}
                    >
                      {icon && (
                        <span className="grid size-3.5 shrink-0 place-items-center [&>svg]:size-3.5">{icon}</span>
                      )}
                      <span className="truncate">{labelOf(v)}</span>
                      {!locked && (
                        <button
                          type="button"
                          tabIndex={-1}
                          disabled={disabled}
                          aria-label={`Remove ${labelOf(v)}`}
                          onClick={() => remove(v)}
                          className="grid size-5 shrink-0 place-items-center rounded opacity-50 transition-opacity hover:opacity-100"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </motion.span>
                  );
                })}
              </AnimatePresence>

              {/* only as wide as its text needs, so an empty input never adds a blank row */}
              <motion.div
                layout="position"
                layoutDependency={selected}
                transition={spring}
                style={{ minWidth: `min(100%, calc(${query.length}ch + 14px))` }}
                className="flex-1"
              >
                <input
                  ref={inputRef}
                  id={id}
                  value={query}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (creatable && next.includes(",")) {
                      addTokens(next);
                      return;
                    }
                    updateQuery(next);
                    setOpen(true);
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData("text");
                    if (!/[,\n\r\t]/.test(pasted.trim())) return;
                    e.preventDefault();
                    addTokens(pasted);
                  }}
                  onKeyDown={onKeyDown}
                  placeholder={selected.length ? undefined : placeholder}
                  autoComplete="off"
                  role="combobox"
                  aria-label={ariaLabel ?? (id ? undefined : placeholder)}
                  aria-expanded={showList}
                  aria-haspopup="listbox"
                  aria-autocomplete="list"
                  aria-controls={showList ? listId : undefined}
                  aria-activedescendant={showList && rows[active] ? `${listId}-${active}` : undefined}
                  // the field draws the focus ring; inline so global :focus-visible styles cannot add a second one
                  style={{ outline: "none", boxShadow: "none" }}
                  className={cn(
                    "h-7 w-full bg-transparent px-1.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500",
                    armed !== null && "caret-transparent"
                  )}
                />
              </motion.div>
            </div>

            {hasRemovable && (
              <button
                type="button"
                disabled={disabled}
                aria-label="Clear selection"
                onClick={clear}
                className="grid size-7 shrink-0 place-items-center rounded-md text-neutral-400 outline-none transition-colors hover:text-neutral-700 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400/60 dark:hover:text-neutral-200"
              >
                <X className="size-3.5" />
              </button>
            )}
            {options.length > 0 && (
              <button
                type="button"
                tabIndex={-1}
                disabled={disabled}
                aria-label={open ? "Hide options" : "Show options"}
                onClick={() => {
                  inputRef.current?.focus();
                  if (open) close();
                  else setOpen(true);
                }}
                className="grid size-7 shrink-0 place-items-center text-neutral-400"
              >
                <ChevronsUpDown className="size-4" />
              </button>
            )}
          </div>
        </motion.div>

        <AnimatePresence>
          {showList && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.1 } }}
              transition={spring}
              style={{ transformOrigin: side === "top" ? "bottom" : "top" }}
              onMouseDown={(e) => e.preventDefault()}
              className={cn(
                "absolute inset-x-0 z-50 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg shadow-neutral-900/5 dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-black/40",
                side === "top" ? "bottom-full mb-2" : "top-full mt-2"
              )}
            >
              <div ref={scrollRef} className="max-h-64 overflow-y-auto overscroll-contain">
                <div
                  id={listId}
                  role="listbox"
                  aria-multiselectable
                  aria-label={ariaLabel ?? placeholder}
                  className="relative p-1"
                >
                  {box && rows.length > 0 && (
                    <motion.div
                      aria-hidden
                      initial={false}
                      animate={{ y: box.y, height: box.h }}
                      transition={spring}
                      className="pointer-events-none absolute inset-x-1 top-0 rounded-lg bg-neutral-100 dark:bg-neutral-800/80"
                    />
                  )}

                  {rows.map((row, i) => {
                    const isSelected = row.kind === "option" && selected.includes(row.option.value);
                    const rowDisabled = isRowDisabled(row);
                    return (
                      <div
                        key={row.key}
                        id={`${listId}-${i}`}
                        ref={(el) => {
                          rowRefs.current[i] = el;
                        }}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={rowDisabled || undefined}
                        onMouseMove={() => !rowDisabled && active !== i && setActive(i)}
                        onClick={() => toggleRow(row)}
                        className={cn(
                          "relative flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-[color,opacity]",
                          active === i || isSelected
                            ? "text-neutral-900 dark:text-white"
                            : "text-neutral-600 dark:text-neutral-400",
                          rowDisabled && "cursor-not-allowed opacity-40"
                        )}
                      >
                        {row.kind === "create" ? (
                          <>
                            <Plus className="size-4 shrink-0" />
                            <span className="min-w-0 truncate">
                              Add <span className="font-medium">“{row.label}”</span>
                            </span>
                          </>
                        ) : (
                          <>
                            {row.option.icon && (
                              <span className="grid size-4 shrink-0 place-items-center [&>svg]:size-4">
                                {row.option.icon}
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate">{row.option.label}</span>
                              {row.option.description && (
                                <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
                                  {row.option.description}
                                </span>
                              )}
                            </span>
                            <AnimatePresence initial={false}>
                              {isSelected && (
                                <motion.span
                                  initial={{ scale: 0.4, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.1 } }}
                                  transition={spring}
                                >
                                  <Check className="size-4" />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </>
                        )}
                      </div>
                    );
                  })}

                  {rows.length === 0 && (
                    <p className="px-3 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">{emptyText}</p>
                  )}
                </div>
              </div>

              {max !== undefined && (
                <p className="border-t border-neutral-200 px-3.5 py-2 text-xs tabular-nums text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                  {selected.length} of {max} selected
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {name && !disabled && selected.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
        <span role="status" className="sr-only">
          {armed !== null
            ? `${labelOf(armed)}${isLocked(armed) ? ", cannot be removed" : ", press Backspace to remove"}`
            : status}
        </span>
      </div>
    </MotionConfig>
  );
}
