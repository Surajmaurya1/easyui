'use client';

import React, {
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  Check,
  ChevronDown,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  Square,
  X,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  CrystalPrompt — AI voice & text prompt composer with an edge-to-edge     */
/*  bottom field of pixel-crystals that rise and follow pointer hover,        */
/*  auto-growing textarea, attachments, model selector, and light/dark UI.   */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export type CrystalPromptPalette = 'prism' | 'ocean' | 'sunset' | 'mono';
export type CrystalPromptTheme = 'auto' | 'light' | 'dark';

export interface CrystalPromptModel {
  id: string;
  name: string;
  description?: string;
  badge?: string;
}

export interface CrystalPromptAttachment {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
}

export interface CrystalPromptSubmit {
  text: string;
  files: File[];
  model: CrystalPromptModel | null;
}

export interface CrystalPromptProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'onSubmit'> {
  /** Controlled prompt text value. Omit for uncontrolled mode. */
  value?: string;
  /** Initial text value when uncontrolled. Default: `""`. */
  defaultValue?: string;
  /** Fired whenever the prompt text changes. */
  onChange?: (value: string) => void;
  /** Fired when submitting via Enter or the send button. */
  onSubmit?: (payload: CrystalPromptSubmit) => void | Promise<void>;

  /** True while an assistant reply is streaming (morphs Send into Stop). */
  streaming?: boolean;
  /** Fired when the user stops a streaming reply or presses Escape while streaming. */
  onStop?: () => void;

  /** Controlled voice listening state. Omit for uncontrolled mode. */
  listening?: boolean;
  /** Initial listening state when uncontrolled. Default: `true`. */
  defaultListening?: boolean;
  /** Fired when the microphone toggle changes listening state. */
  onListeningChange?: (listening: boolean) => void;

  /** Placeholder displayed when `listening` is true and text is empty. Default: `"Listening..."`. */
  listeningPlaceholder?: string;
  /** Placeholder displayed when `listening` is false and text is empty. Default: `"Ask anything..."`. */
  placeholder?: string;

  /** Available AI models in the toolbar selector. Pass `[]` to hide the selector. */
  models?: CrystalPromptModel[];
  /** Controlled active model ID. */
  model?: string;
  /** Uncontrolled initial model ID. */
  defaultModel?: string;
  /** Fired when the active model changes. */
  onModelChange?: (id: string) => void;

  /** Enable file attachment picker, drag-and-drop, and paste handling. Default: `true`. */
  allowAttachments?: boolean;
  /** Maximum attached files allowed at once. Default: `5`. */
  maxFiles?: number;
  /** Maximum attachment size in MB. Default: `10`. */
  maxFileSizeMB?: number;
  /** File accept filter, e.g. `"image/*,.pdf"`. */
  accept?: string;
  /** Optional custom handler when the `+` button is clicked. */
  onAdd?: () => void;
  /** Fired when clicking `×` while input and attachments are empty. */
  onDismiss?: () => void;
  /** Extra action nodes placed cleanly in the left toolbar beside the model selector. */
  actions?: ReactNode;

  /** Maximum height of the auto-growing textarea in pixels. Default: `180`. */
  maxHeight?: number;
  /** Accessible label for the `+` button. Default: `"Add attachment or context"`. */
  addLabel?: string;
  /** Accessible label for the prompt input. Default: `"Prompt input"`. */
  inputLabel?: string;

  /** Color theme of the crystal wave along the bottom. Default: `"prism"`. */
  palette?: CrystalPromptPalette | readonly string[];
  /** Crystal field intensity multiplier (`0.2` to `2`). Default: `1`. */
  crystalIntensity?: number;
  /** Resting height of the bottom crystal band in pixels. Default: `26`. */
  crystalHeight?: number;
  /** Whether the bottom crystals rise and follow pointer hover. Default: `true`. */
  followHover?: boolean;
  /** Surface theme: `"auto"` (follows `.dark`), `"light"`, or `"dark"`. Default: `"auto"`. */
  theme?: CrystalPromptTheme;
  /** Pause the canvas animation loop (for example when offscreen). Default: `false`. */
  paused?: boolean;
  /** Disables the input and control buttons. Default: `false`. */
  disabled?: boolean;
  className?: string;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
};

const DEFAULT_MODELS: CrystalPromptModel[] = [
  { id: 'auto', name: 'Auto', description: 'Adapts speed and depth per prompt' },
  { id: 'fast', name: 'Fast', description: 'Instant everyday responses', badge: 'Fast' },
  { id: 'reasoning', name: 'Reasoning', description: 'Deep multi-step thinking', badge: 'Deep' },
];

const PALETTES_DARK: Record<CrystalPromptPalette, readonly string[]> = {
  prism: ['#FF463A', '#FF9F2E', '#FACC15', '#34D399', '#38BDF8', '#818CF8', '#E879F9'],
  ocean: ['#0EA5E9', '#22D3EE', '#34D399', '#38BDF8', '#818CF8', '#6366F1'],
  sunset: ['#FB7185', '#F97316', '#FBBF24', '#F43F5E', '#D946EF', '#A855F7'],
  mono: ['#71717A', '#D4D4D8', '#FFFFFF', '#E4E4E7', '#A1A1AA'],
};

const PALETTES_LIGHT: Record<CrystalPromptPalette, readonly string[]> = {
  prism: ['#E11D48', '#EA580C', '#D97706', '#059669', '#0284C7', '#4F46E5', '#C026D3'],
  ocean: ['#0369A1', '#0891B2', '#059669', '#0284C7', '#4F46E5', '#4338CA'],
  sunset: ['#E11D48', '#EA580C', '#D97706', '#DC2626', '#C026D3', '#7E22CE'],
  mono: ['#71717A', '#3F3F46', '#09090B', '#27272A', '#52525B'],
};

function parseHexToRgb(hex: string): Rgb {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return { r: 96, g: 165, b: 250 };
}

function sampleSpectrum(stops: readonly Rgb[], t: number): Rgb {
  if (stops.length === 0) return { r: 96, g: 165, b: 250 };
  if (stops.length === 1) return stops[0];
  const clamped = clamp(t, 0, 1) * (stops.length - 1);
  const idx = Math.floor(clamped);
  const frac = clamped - idx;
  const a = stops[idx];
  const b = stops[Math.min(idx + 1, stops.length - 1)];
  return {
    r: Math.round(a.r + (b.r - a.r) * frac),
    g: Math.round(a.g + (b.g - a.g) * frac),
    b: Math.round(a.b + (b.b - a.b) * frac),
  };
}

function hashCell(col: number, row: number): number {
  let n = Math.imul(col + 374761393, 668265263) ^ Math.imul(row + 1274126177, 2246822519);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 3266489917) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function matchesAccept(file: { name: string; type: string }, accept?: string) {
  if (!accept) return true;
  const rules = accept.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return rules.some((r) =>
    r.startsWith('.') ? name.endsWith(r) : r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r,
  );
}

function AttachmentIcon({ file }: { file: { name: string; type: string } }) {
  const n = file.name.toLowerCase();
  if (/\.(csv|xlsx?|json|tsv)$/.test(n)) {
    return <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  if (/\.(tsx?|jsx?|py|rb|go|rs|java|c|cpp|cs|php|sh|html|css|md|txt|yml|yaml|sql)$/.test(n) || file.type.startsWith('text/')) {
    return <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  return <FileText className="h-3.5 w-3.5" aria-hidden="true" />;
}

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');

/* -------------------------------------------------------------------------- */
/*  Compact Model Picker                                                      */
/* -------------------------------------------------------------------------- */

function ModelSelector({
  models,
  value,
  onChange,
  disabled,
  themeMode,
}: {
  models: CrystalPromptModel[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  themeMode: CrystalPromptTheme;
}) {
  const reduce = useReducedMotion() ?? false;
  const uid = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [flipUp, setFlipUp] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);

  const current = models.find((m) => m.id === value) ?? models[0];
  const currentIdx = Math.max(0, models.findIndex((m) => m.id === current?.id));

  const place = useCallback(() => {
    const r = btnRef.current?.getBoundingClientRect();
    if (!r || typeof window === 'undefined') return;
    const spaceAbove = r.top;
    const spaceBelow = window.innerHeight - r.bottom;
    setFlipUp(spaceAbove >= 190 || spaceAbove > spaceBelow);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onWin = () => place();
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onWin);
    window.addEventListener('scroll', onWin, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onWin);
      window.removeEventListener('scroll', onWin, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (open) {
      setActiveIdx(currentIdx);
      requestAnimationFrame(() => listRef.current?.focus());
    }
  }, [open, currentIdx]);

  const choose = (idx: number) => {
    const m = models[idx];
    if (!m) return;
    onChange(m.id);
    setOpen(false);
    btnRef.current?.focus();
  };

  const onListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % models.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + models.length) % models.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(models.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(activeIdx);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      if (e.key === 'Escape') {
        e.preventDefault();
        btnRef.current?.focus();
      }
    }
  };

  if (!current) return null;

  const pillClasses =
    themeMode === 'light'
      ? 'bg-[#F1F1F3]/90 text-[#27272A] border-black/[0.07] hover:bg-[#E4E4E7]/95 hover:text-[#09090B]'
      : themeMode === 'dark'
        ? 'bg-[#2C2C30]/85 text-[#E4E4E7] border-white/[0.08] hover:bg-[#3A3A40]/95 hover:text-white'
        : 'bg-[#F1F1F3]/90 text-[#27272A] border-black/[0.07] hover:bg-[#E4E4E7]/95 hover:text-[#09090B] dark:bg-[#2C2C30]/85 dark:text-[#E4E4E7] dark:border-white/[0.08] dark:hover:bg-[#3A3A40]/95 dark:hover:text-white';

  const menuClasses =
    themeMode === 'light'
      ? 'bg-white/95 border-black/[0.09] text-[#111113] shadow-[0_14px_34px_-10px_rgba(15,15,20,0.18)]'
      : themeMode === 'dark'
        ? 'bg-[#1D1D21]/95 border-white/[0.11] text-[#F4F4F5] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.75)]'
        : 'bg-white/95 border-black/[0.09] text-[#111113] shadow-[0_14px_34px_-10px_rgba(15,15,20,0.18)] dark:bg-[#1D1D21]/95 dark:border-white/[0.11] dark:text-[#F4F4F5] dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.75)]';

  const optionActiveBg =
    themeMode === 'light'
      ? 'bg-black/[0.05]'
      : themeMode === 'dark'
        ? 'bg-white/[0.08]'
        : 'bg-black/[0.05] dark:bg-white/[0.08]';

  const badgeClasses =
    themeMode === 'light'
      ? 'bg-black/[0.06] text-neutral-600'
      : themeMode === 'dark'
        ? 'bg-white/[0.10] text-neutral-300'
        : 'bg-black/[0.06] text-neutral-600 dark:bg-white/[0.10] dark:text-neutral-300';

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Model: ${current.name}`}
        onClick={() => {
          if (disabled) return;
          place();
          setOpen((prev) => !prev);
        }}
        className={cx(
          'inline-flex h-9 max-w-[140px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium backdrop-blur-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 sm:h-10 sm:max-w-[180px]',
          pillClasses,
          'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
        )}
      >
        <span className="truncate">{current.name}</span>
        <ChevronDown
          className={cx('h-3.5 w-3.5 shrink-0 opacity-70 transition-transform duration-150', open && 'rotate-180')}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            aria-label="Select AI model"
            aria-activedescendant={`${uid}-opt-${activeIdx}`}
            onKeyDown={onListKeyDown}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: flipUp ? 6 : -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: flipUp ? 4 : -4, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
            className={cx(
              'absolute left-0 z-30 w-60 rounded-2xl border p-1.5 backdrop-blur-xl outline-none focus-visible:outline-none',
              flipUp ? 'bottom-full mb-2' : 'top-full mt-2',
              menuClasses,
            )}
          >
            {models.map((item, idx) => {
              const selected = item.id === current.id;
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  id={`${uid}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => choose(idx)}
                  className={cx(
                    'flex w-full items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                    active && optionActiveBg,
                    'cursor-pointer',
                  )}
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-[12.5px] font-medium">
                      <span className="truncate">{item.name}</span>
                      {item.badge && (
                        <span className={cx('rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none', badgeClasses)}>
                          {item.badge}
                        </span>
                      )}
                    </span>
                    {item.description && (
                      <span className="mt-0.5 block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                        {item.description}
                      </span>
                    )}
                  </span>
                  {selected && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-85" strokeWidth={2.2} aria-hidden="true" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  CrystalPrompt                                                             */
/* -------------------------------------------------------------------------- */

export const CrystalPrompt: React.FC<CrystalPromptProps> = ({
  value,
  defaultValue = '',
  onChange,
  onSubmit,
  streaming = false,
  onStop,
  listening,
  defaultListening = true,
  onListeningChange,
  listeningPlaceholder = 'Listening...',
  placeholder = 'Ask anything...',
  models = DEFAULT_MODELS,
  model,
  defaultModel,
  onModelChange,
  allowAttachments = true,
  maxFiles = 5,
  maxFileSizeMB = 10,
  accept,
  onAdd,
  onDismiss,
  actions,
  maxHeight = 180,
  addLabel = 'Add attachment or context',
  inputLabel = 'Prompt input',
  palette = 'prism',
  crystalIntensity = 1,
  crystalHeight = 26,
  followHover = true,
  theme = 'auto',
  paused = false,
  disabled = false,
  className,
  style,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);

  const [internalValue, setInternalValue] = useState(defaultValue);
  const isValueControlled = value !== undefined;
  const currentValue = isValueControlled ? value : internalValue;

  const [internalListening, setInternalListening] = useState(defaultListening);
  const isListeningControlled = listening !== undefined;
  const isListening = isListeningControlled ? listening : internalListening;

  const [internalModelId, setInternalModelId] = useState(
    () => defaultModel ?? models[0]?.id ?? '',
  );
  const activeModelId = model ?? internalModelId;
  const activeModel = models.find((m) => m.id === activeModelId) ?? models[0] ?? null;

  const [attachments, setAttachments] = useState<CrystalPromptAttachment[]>([]);
  const attachmentsRef = useRef(attachments);
  attachmentsRef.current = attachments;
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const [isInViewport, setIsInViewport] = useState(true);
  const [detectedDark, setDetectedDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  // Cleanup any created object URLs on unmount
  useEffect(() => {
    return () => {
      for (const att of attachmentsRef.current) {
        if (att.previewUrl) URL.revokeObjectURL(att.previewUrl);
      }
    };
  }, []);

  // Auto-clear transient validation errors
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(t);
  }, [error]);

  // Auto-size textarea height cleanly without overlapping controls
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const next = clamp(el.scrollHeight, 26, maxHeight);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [currentValue, maxHeight]);

  // Sync theme with root `html.dark` or nearest `.dark` ancestor when theme === 'auto'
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

  const paletteStops = useMemo(() => {
    const rawList =
      typeof palette === 'string'
        ? isDark
          ? PALETTES_DARK[palette]
          : PALETTES_LIGHT[palette]
        : palette;
    return (rawList.length > 0 ? rawList : PALETTES_DARK.prism).map(parseHexToRgb);
  }, [palette, isDark]);

  // Keep dynamic props accessible inside the animation loop without tearing down RAF
  const stateRef = useRef({
    isListening,
    isDark,
    paletteStops,
    intensity: clamp(crystalIntensity, 0.2, 2),
    baseHeight: clamp(crystalHeight, 12, 96),
    followHover,
    paused,
    reducedMotion: prefersReducedMotion,
    isInViewport,
  });

  stateRef.current = {
    isListening,
    isDark,
    paletteStops,
    intensity: clamp(crystalIntensity, 0.2, 2),
    baseHeight: clamp(crystalHeight, 12, 96),
    followHover,
    paused,
    reducedMotion: prefersReducedMotion,
    isInViewport,
  };

  // High-frequency pointer tracking (never stored in React state)
  const pointerTargetRef = useRef({ x: 0, y: 0, active: false });
  const pointerCurrentRef = useRef({ x: 0, y: 0, strength: 0, vx: 0, initialized: false });
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const drawFrameRef = useRef<((timeSec: number) => void) | null>(null);

  const updatePointer = useCallback((clientX: number, clientY: number) => {
    if (!stateRef.current.followHover) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const layoutW = el.clientWidth || rect.width;
    const layoutH = el.clientHeight || rect.height;
    const scaleX = rect.width > 0 ? layoutW / rect.width : 1;
    const scaleY = rect.height > 0 ? layoutH / rect.height : 1;
    const x = clamp((clientX - rect.left) * scaleX, 0, layoutW);
    const y = clamp((clientY - rect.top) * scaleY, 0, layoutH);
    const wasInactive = !pointerTargetRef.current.active && pointerCurrentRef.current.strength < 0.05;
    pointerTargetRef.current = { x, y, active: true };
    if (!pointerCurrentRef.current.initialized || wasInactive) {
      pointerCurrentRef.current.x = x;
      pointerCurrentRef.current.y = y;
      pointerCurrentRef.current.vx = 0;
      pointerCurrentRef.current.initialized = true;
    }
  }, []);

  const releasePointer = useCallback(() => {
    pointerTargetRef.current.active = false;
  }, []);

  // Track viewport visibility to pause offscreen animations
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInViewport(entry.isIntersecting || entry.intersectionRatio > 0);
      },
      { rootMargin: '80px 0px', threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Canvas crystal simulation and rendering — always uses full clientWidth/clientHeight (never contentRect!)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const syncCanvasSize = () => {
      const w = container.clientWidth || container.getBoundingClientRect().width;
      const h = container.clientHeight || container.getBoundingClientRect().height;
      if (w <= 0 || h <= 0) return;
      const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      sizeRef.current = { width: w, height: h, dpr };
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
    };

    syncCanvasSize();

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
      if (drawFrameRef.current && (stateRef.current.reducedMotion || stateRef.current.paused)) {
        drawFrameRef.current(0);
      }
    });
    resizeObserver.observe(container);

    const drawCrystalField = (t: number) => {
      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) return;

      const {
        isListening: activeListen,
        isDark: darkMode,
        paletteStops: stops,
        intensity,
        baseHeight,
        followHover: hoverEnabled,
        reducedMotion: reduced,
      } = stateRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cell = 5;
      const cols = Math.ceil(width / cell) + 1;
      const rows = Math.ceil(height / cell) + 1;
      const ptr = pointerCurrentRef.current;
      const hoverStrength = hoverEnabled && !reduced ? ptr.strength : 0;

      // Subtle atmospheric aura beneath the crystal crest & hover spire
      if (hoverStrength > 0.03) {
        const glowX = ptr.x;
        const glowColor = sampleSpectrum(stops, clamp(glowX / Math.max(width, 1), 0, 1));
        const glowRadius = Math.max(96, height * 0.85);
        const grad = ctx.createRadialGradient(
          glowX,
          height - 4,
          4,
          glowX,
          clamp(ptr.y, height * 0.25, height),
          glowRadius,
        );
        const maxGlowAlpha = (darkMode ? 0.14 : 0.06) * hoverStrength * intensity;
        grad.addColorStop(0, `rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, ${maxGlowAlpha.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      const listenFactor = activeListen ? 1 : 0.52;
      const cursorReach = clamp(height - ptr.y + 14, baseHeight * 1.35, height * 0.84);
      const maxScanHeight = Math.min(
        height,
        Math.max(baseHeight * 2.1, hoverStrength > 0.02 ? cursorReach + 44 : baseHeight * 2.1) + 28,
      );
      const maxRowFromBottom = Math.min(rows, Math.ceil(maxScanHeight / cell) + 1);
      const velocityLean = clamp(ptr.vx * 0.022, -16, 16);

      for (let col = 0; col < cols; col += 1) {
        const cellX = col * cell + cell * 0.5;
        const nx = cellX / Math.max(width, 1);

        // Edge-to-edge full coverage with only a tiny 3px micro-softening at the outer rim
        const edgeFade = smoothstep(0, 4, cellX) * smoothstep(0, 4, width - cellX);
        if (edgeFade <= 0.01) continue;

        // Multi-harmonic organic wave along the full bottom border
        const wave = reduced
          ? 0.58 + 0.14 * Math.sin(nx * Math.PI * 3)
          : 0.46 +
            0.26 * Math.sin(nx * 5.6 - t * 1.45) +
            0.18 * Math.sin(nx * 11.8 + t * 2.15) +
            0.10 * Math.cos(nx * 20.4 - t * 1.05);

        const ambientH = Math.max(6, baseHeight * listenFactor * wave * intensity);

        // Magnetic spire pull toward hover position
        let corePull = 0;
        let colPull = 0;
        let localShimmer = 0;
        if (hoverStrength > 0.01) {
          const dx = cellX - ptr.x;
          const core = Math.exp(-(dx * dx) / (2 * 28 * 28));
          const mid = Math.exp(-(dx * dx) / (2 * 64 * 64));
          const wide = Math.exp(-(dx * dx) / (2 * 135 * 135));
          corePull = core * hoverStrength;
          colPull = (0.58 * core + 0.28 * mid + 0.14 * wide) * hoverStrength;
          localShimmer = Math.sin(t * 7.4 + col * 0.65) * 3.5 * core * hoverStrength;
        }

        const crestHeight = Math.max(
          ambientH,
          ambientH * (1 - 0.3 * colPull) + cursorReach * colPull + localShimmer,
        );

        for (let bRow = 0; bRow < maxRowFromBottom; bRow += 1) {
          const row = rows - 1 - bRow;
          const cellY = row * cell + cell * 0.5;
          const distFromBottom = height - cellY;
          if (distFromBottom < 0) continue;

          const heightNorm = clamp(distFromBottom / Math.max(height, 1), 0, 1);

          // Apply subtle velocity lean near the peak of the hover spire
          const skewedDx = cellX - (ptr.x + velocityLean * heightNorm);
          const effectivePull =
            hoverStrength > 0.01
              ? Math.exp(-(skewedDx * skewedDx) / (2 * 30 * 30)) * hoverStrength
              : 0;

          const localCrest = crestHeight + effectivePull * 6;
          const depth = localCrest - distFromBottom;

          const checker = (col + row) & 1;
          const h = hashCell(col, row);
          let energy = 0;

          if (depth >= 0) {
            const crestNorm = clamp(depth / Math.max(localCrest, 1), 0, 1);
            const checkerGate = checker === 0 ? 1 : 0.68 + 0.32 * smoothstep(4, 22, depth);
            const edgeRoughness = smoothstep(0, 12, depth);
            if (depth > 4 || h < 0.78 || checker === 0) {
              energy = (0.36 + 0.64 * Math.pow(crestNorm, 0.55)) * checkerGate * (0.45 + 0.55 * edgeRoughness);
            }
          } else {
            // Sparkling crystal spray breaking above the crest & reaching toward cursor
            const above = -depth;
            const sprayRange = 12 + 34 * (corePull + effectivePull * 0.5);
            if (above <= sprayRange) {
              const frac = above / Math.max(sprayRange, 1);
              const twinkle = reduced ? 0.65 : 0.5 + 0.5 * Math.sin(t * 3.8 + h * 26.0 + col * 0.4);
              const threshold = 0.34 + 0.58 * frac - 0.16 * corePull;
              if (h > threshold && twinkle > 0.28) {
                energy = (1 - frac) * (0.55 + 0.45 * twinkle);
              }
            }
          }

          // Extra illuminated facet clusters right around the cursor tip
          let cursorBoost = 0;
          if (hoverStrength > 0.03) {
            const ddx = cellX - ptr.x;
            const ddy = cellY - ptr.y;
            const distToCursor = Math.hypot(ddx, ddy);
            if (distToCursor < 46) {
              const prox = (1 - smoothstep(0, 46, distToCursor)) * hoverStrength;
              cursorBoost = prox;
              if (energy === 0 && h > 0.62 - prox * 0.28 && ((col + row) & 1) === 0) {
                energy = prox * 0.72;
              }
            }
          }

          if (energy <= 0.03) continue;

          // Color spectrum shifting subtly with time, height, and cursor proximity
          const colorPos = clamp(
            nx +
              (reduced ? 0 : 0.04 * Math.sin(t * 0.8 + heightNorm * 2.5)) -
              cursorBoost * 0.08,
            0,
            1,
          );
          const rgb = sampleSpectrum(stops, colorPos);

          const alpha = clamp(
            energy * edgeFade * intensity * (darkMode ? 0.94 : 0.88) + cursorBoost * 0.18,
            0,
            1,
          );
          if (alpha <= 0.03) continue;

          const facetSize = clamp(2.1 + energy * 1.45 + cursorBoost * 0.7, 1.8, 4.1);
          const half = facetSize * 0.5;

          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
          ctx.fillRect(cellX - half, cellY - half, facetSize, facetSize);

          if (energy + cursorBoost > 0.82 && checker === 0 && h > 0.55) {
            const glintAlpha = clamp((energy + cursorBoost - 0.75) * (darkMode ? 0.72 : 0.45), 0, 0.75);
            ctx.fillStyle = darkMode
              ? `rgba(255, 255, 255, ${glintAlpha.toFixed(3)})`
              : `rgba(255, 255, 255, ${(glintAlpha * 0.7).toFixed(3)})`;
            ctx.fillRect(cellX - 0.6, cellY - 0.6, 1.2, 1.2);
          }
        }
      }
    };

    drawFrameRef.current = drawCrystalField;

    let rafId = 0;
    const startMs = performance.now();
    let lastMs = startMs;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;
      const elapsed = (now - startMs) * 0.001;

      const { reducedMotion, paused: isPaused, isInViewport: visible, followHover: hoverOn } = stateRef.current;

      const target = pointerTargetRef.current;
      const curr = pointerCurrentRef.current;
      const posFactor = 1 - Math.exp(-15 * dt);
      const strengthFactor = 1 - Math.exp((target.active && hoverOn ? -11 : -5.5) * dt);

      const prevX = curr.x;
      if (target.active && hoverOn) {
        curr.x += (target.x - curr.x) * posFactor;
        curr.y += (target.y - curr.y) * posFactor;
        const instVx = (curr.x - prevX) / dt;
        curr.vx += (instVx - curr.vx) * (1 - Math.exp(-10 * dt));
      } else {
        curr.vx *= Math.exp(-8 * dt);
      }

      const targetStrength = target.active && hoverOn ? 1 : 0;
      curr.strength += (targetStrength - curr.strength) * strengthFactor;
      if (curr.strength < 0.002 && !target.active) {
        curr.strength = 0;
      }

      if (reducedMotion || isPaused || !visible) {
        drawCrystalField(0);
        return;
      }

      drawCrystalField(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    if (stateRef.current.reducedMotion || stateRef.current.paused || !stateRef.current.isInViewport) {
      drawCrystalField(0);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      drawFrameRef.current = null;
    };
  }, [prefersReducedMotion, paused, isInViewport, isDark, paletteStops]);

  useEffect(() => {
    if ((prefersReducedMotion || paused || !isInViewport) && drawFrameRef.current) {
      drawFrameRef.current(0);
    }
  }, [prefersReducedMotion, paused, isInViewport, isListening, crystalIntensity, crystalHeight, followHover]);

  const setText = (next: string) => {
    if (!isValueControlled) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      if (!allowAttachments || disabled) return;
      const room = maxFiles - attachmentsRef.current.length;
      if (room <= 0) {
        setError(`Up to ${maxFiles} files allowed.`);
        return;
      }

      const next: CrystalPromptAttachment[] = [];
      let rejected = '';
      for (const file of Array.from(incoming)) {
        if (next.length >= room) {
          rejected = `Up to ${maxFiles} files allowed.`;
          break;
        }
        if (!matchesAccept(file, accept)) {
          rejected = `${file.name} isn't an accepted file type.`;
          continue;
        }
        if (file.size > maxFileSizeMB * 1024 * 1024) {
          rejected = `${file.name} exceeds ${maxFileSizeMB} MB.`;
          continue;
        }
        const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
        next.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          previewUrl,
        });
      }

      if (rejected) setError(rejected);
      if (next.length) setAttachments((prev) => [...prev, ...next]);
    },
    [allowAttachments, disabled, maxFiles, accept, maxFileSizeMB],
  );

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const toggleListening = () => {
    if (disabled) return;
    const next = !isListening;
    if (!isListeningControlled) {
      setInternalListening(next);
    }
    onListeningChange?.(next);
  };

  const handleSubmit = async () => {
    if (disabled || sending) return;
    const trimmed = currentValue.trim();
    const currentFiles = attachmentsRef.current.map((a) => a.file);
    if (!trimmed && currentFiles.length === 0) return;

    const prevText = currentValue;
    const prevAttachments = attachmentsRef.current;

    setText('');
    setAttachments([]);
    setSending(true);
    try {
      await onSubmit?.({
        text: trimmed,
        files: currentFiles,
        model: activeModel,
      });
      for (const att of prevAttachments) {
        if (att.previewUrl) URL.revokeObjectURL(att.previewUrl);
      }
    } catch {
      setText(prevText);
      setAttachments(prevAttachments);
      setError('Failed to send prompt.');
    } finally {
      setSending(false);
    }
  };

  const handleClearOrDismiss = () => {
    if (disabled) return;
    if (currentValue.length > 0 || attachments.length > 0) {
      setText('');
      for (const att of attachments) {
        if (att.previewUrl) URL.revokeObjectURL(att.previewUrl);
      }
      setAttachments([]);
      textareaRef.current?.focus();
      return;
    }
    if (isListening) {
      if (!isListeningControlled) {
        setInternalListening(false);
      }
      onListeningChange?.(false);
    }
    onDismiss?.();
  };

  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (!allowAttachments || disabled) return;
    const files = Array.from(e.clipboardData?.files ?? []);
    if (files.length) {
      e.preventDefault();
      addFiles(files);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (composingRef.current || e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') {
      if (streaming && onStop) {
        e.preventDefault();
        onStop();
        return;
      }
      if (currentValue.length > 0 || attachments.length > 0) {
        e.preventDefault();
        handleClearOrDismiss();
      } else {
        textareaRef.current?.blur();
      }
      return;
    }
    if (e.key === 'Enter') {
      if (e.metaKey || e.ctrlKey || !e.shiftKey) {
        e.preventDefault();
        void handleSubmit();
      }
    }
  };

  const hasContent = currentValue.trim().length > 0 || attachments.length > 0;
  const sendReady = !disabled && (streaming || hasContent);
  const effectivePlaceholder = isListening ? listeningPlaceholder : placeholder;

  const surfaceClasses =
    theme === 'light'
      ? 'bg-white border-black/[0.09] hover:border-black/[0.15] focus-within:border-black/[0.25] text-[#111113] shadow-[0_2px_6px_rgba(15,15,20,0.04),0_20px_44px_-24px_rgba(15,15,20,0.16)]'
      : theme === 'dark'
        ? 'bg-[#18181B] border-white/[0.09] hover:border-white/[0.16] focus-within:border-white/[0.25] text-[#F4F4F5] shadow-[0_20px_48px_-24px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.05)]'
        : 'bg-white border-black/[0.09] hover:border-black/[0.15] focus-within:border-black/[0.25] text-[#111113] shadow-[0_2px_6px_rgba(15,15,20,0.04),0_20px_44px_-24px_rgba(15,15,20,0.16)] dark:bg-[#18181B] dark:border-white/[0.09] dark:hover:border-white/[0.16] dark:focus-within:border-white/[0.25] dark:text-[#F4F4F5] dark:shadow-[0_20px_48px_-24px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.05)]';

  const circleBtnClasses =
    theme === 'light'
      ? 'bg-[#F1F1F3]/90 text-[#27272A] border-black/[0.07] hover:bg-[#E4E4E7]/95 hover:text-[#09090B]'
      : theme === 'dark'
        ? 'bg-[#2C2C30]/85 text-[#E4E4E7] border-white/[0.08] hover:bg-[#3A3A40]/95 hover:text-white'
        : 'bg-[#F1F1F3]/90 text-[#27272A] border-black/[0.07] hover:bg-[#E4E4E7]/95 hover:text-[#09090B] dark:bg-[#2C2C30]/85 dark:text-[#E4E4E7] dark:border-white/[0.08] dark:hover:bg-[#3A3A40]/95 dark:hover:text-white';

  const activeMicClasses =
    theme === 'light'
      ? 'bg-[#E9E9EC]/95 text-[#09090B] border-black/[0.14]'
      : theme === 'dark'
        ? 'bg-[#323237]/90 text-white border-white/[0.15]'
        : 'bg-[#E9E9EC]/95 text-[#09090B] border-black/[0.14] dark:bg-[#323237]/90 dark:text-white dark:border-white/[0.15]';

  const sendBtnClasses =
    theme === 'light'
      ? 'bg-[#111113] text-white border-transparent hover:bg-[#27272A]'
      : theme === 'dark'
        ? 'bg-[#F4F4F5] text-[#111113] border-transparent hover:bg-white'
        : 'bg-[#111113] text-white border-transparent hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:text-[#111113] dark:hover:bg-white';

  const inputClasses =
    theme === 'light'
      ? 'text-[#111113] placeholder:text-[#71717A]'
      : theme === 'dark'
        ? 'text-[#F4F4F5] placeholder:text-[#71717A]'
        : 'text-[#111113] placeholder:text-[#71717A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]';

  const chipClasses =
    theme === 'light'
      ? 'bg-[#F4F4F5]/95 border-black/[0.07] text-neutral-800'
      : theme === 'dark'
        ? 'bg-[#26262B]/90 border-white/[0.08] text-neutral-200'
        : 'bg-[#F4F4F5]/95 border-black/[0.07] text-neutral-800 dark:bg-[#26262B]/90 dark:border-white/[0.08] dark:text-neutral-200';

  const dropOverlayClasses =
    theme === 'light'
      ? 'bg-white/90 text-neutral-800 ring-neutral-400'
      : theme === 'dark'
        ? 'bg-[#18181B]/90 text-neutral-100 ring-white/35'
        : 'bg-white/90 text-neutral-800 ring-neutral-400 dark:bg-[#18181B]/90 dark:text-neutral-100 dark:ring-white/35';

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="Crystal prompt composer"
      onPointerEnter={(e) => {
        updatePointer(e.clientX, e.clientY);
        onPointerEnter?.(e);
      }}
      onPointerMove={(e) => {
        updatePointer(e.clientX, e.clientY);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        releasePointer();
        onPointerLeave?.(e);
      }}
      onPointerDown={(e) => {
        updatePointer(e.clientX, e.clientY);
        onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === 'touch') releasePointer();
        onPointerUp?.(e);
      }}
      onPointerCancel={(e) => {
        releasePointer();
        onPointerCancel?.(e);
      }}
      onDragEnter={(e) => {
        onDragEnter?.(e);
        if (!allowAttachments || disabled || !hasFiles(e)) return;
        e.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      }}
      onDragOver={(e) => {
        onDragOver?.(e);
        if (allowAttachments && !disabled && hasFiles(e)) e.preventDefault();
      }}
      onDragLeave={(e) => {
        onDragLeave?.(e);
        if (!allowAttachments) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }}
      onDrop={(e) => {
        onDrop?.(e);
        if (!allowAttachments) return;
        dragDepth.current = 0;
        setDragging(false);
        if (!disabled && e.dataTransfer?.files?.length) {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }
      }}
      className={cx(
        'relative flex min-h-[136px] w-full max-w-[620px] flex-col justify-between rounded-[28px] border px-4 pb-3.5 pt-4 font-sans transition-[border-color,background-color,box-shadow] duration-200 antialiased sm:min-h-[144px] sm:px-5 sm:pb-4 sm:pt-4',
        surfaceClasses,
        disabled && 'opacity-60',
        className,
      )}
      style={style}
      {...rest}
    >
      {/* Clipped edge-to-edge crystal canvas layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[28px]"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* Attachment chips */}
      <AnimatePresence initial={false}>
        {attachments.length > 0 && (
          <motion.ul
            aria-label="Attachments"
            initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex flex-wrap gap-1.5 overflow-hidden px-1 pb-2"
          >
            {attachments.map((att) => (
              <li
                key={att.id}
                className={cx(
                  'flex h-10 max-w-full items-center gap-2 rounded-xl border py-1 pl-1.5 pr-1 backdrop-blur-md',
                  chipClasses,
                )}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-lg bg-black/[0.05] text-neutral-600 dark:bg-white/[0.08] dark:text-neutral-300">
                  {att.previewUrl ? (
                    <img src={att.previewUrl} alt="" className="h-full w-full object-cover" draggable={false} />
                  ) : (
                    <AttachmentIcon file={att} />
                  )}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block max-w-[140px] truncate text-[11.5px] font-medium">{att.name}</span>
                  <span className="block text-[10px] text-neutral-500">{formatBytes(att.size)}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${att.name}`}
                  onClick={() => removeAttachment(att.id)}
                  className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-lg text-neutral-500 transition-colors hover:bg-black/[0.06] hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:hover:bg-white/[0.09] dark:hover:text-white dark:focus-visible:ring-white/40"
                >
                  <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {/* Auto-growing prompt input */}
      <div className="relative z-10 px-1 pt-0.5">
        <textarea
          ref={textareaRef}
          rows={1}
          value={currentValue}
          disabled={disabled}
          aria-label={inputLabel}
          placeholder={effectivePlaceholder}
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onCompositionEnd={() => {
            composingRef.current = false;
          }}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          className={cx(
            'block min-h-[28px] w-full resize-none bg-transparent text-base font-normal leading-6 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 sm:text-[15px]',
            inputClasses,
            'disabled:cursor-not-allowed',
          )}
        />
        {error && (
          <p role="alert" aria-live="polite" className="mt-1 truncate text-[11.5px] text-rose-500">
            {error}
          </p>
        )}
      </div>

      {/* Bottom control row — spacious non-overlapping left & right clusters */}
      <div className="relative z-10 mt-4 flex items-center justify-between gap-2 sm:mt-5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
          {allowAttachments && (
            <input
              ref={fileInputRef}
              type="file"
              multiple
              hidden
              accept={accept}
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = '';
              }}
            />
          )}

          <motion.button
            type="button"
            disabled={disabled || (allowAttachments && !onAdd && attachments.length >= maxFiles)}
            aria-label={addLabel}
            title={addLabel}
            onClick={() => {
              if (onAdd) {
                onAdd();
              } else if (allowAttachments) {
                fileInputRef.current?.click();
              }
            }}
            whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.94 }}
            className={cx(
              'grid h-9 w-9 shrink-0 place-items-center rounded-full border backdrop-blur-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 sm:h-10 sm:w-10',
              circleBtnClasses,
              'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
            )}
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
          </motion.button>

          {models.length > 0 && (
            <ModelSelector
              models={models}
              value={activeModelId}
              disabled={disabled}
              themeMode={theme}
              onChange={(id) => {
                setInternalModelId(id);
                onModelChange?.(id);
              }}
            />
          )}

          {actions}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <AnimatePresence initial={false}>
            {(hasContent || streaming) && (
              <motion.button
                key="send-stop"
                type="button"
                disabled={!sendReady}
                aria-label={streaming ? 'Stop generating' : 'Send prompt'}
                title={streaming ? 'Stop (Esc)' : 'Send prompt'}
                onClick={() => (streaming ? onStop?.() : void handleSubmit())}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.84 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.84 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.94 }}
                className={cx(
                  'grid h-9 w-9 shrink-0 place-items-center rounded-full border shadow-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 sm:h-10 sm:w-10',
                  sendBtnClasses,
                  'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
                )}
              >
                {streaming ? (
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <ArrowUp className="h-[17px] w-[17px]" strokeWidth={2.1} aria-hidden="true" />
                )}
              </motion.button>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            disabled={disabled}
            aria-label={isListening ? 'Stop listening' : 'Start listening'}
            aria-pressed={isListening}
            title={isListening ? 'Listening active (click to pause)' : 'Start voice listening'}
            onClick={toggleListening}
            whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.94 }}
            className={cx(
              'relative grid h-9 w-9 shrink-0 place-items-center rounded-full border backdrop-blur-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 sm:h-10 sm:w-10',
              isListening ? activeMicClasses : circleBtnClasses,
              'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
            )}
          >
            {isListening ? (
              <Mic className="h-[17px] w-[17px]" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <MicOff className="h-[17px] w-[17px] opacity-75" strokeWidth={1.85} aria-hidden="true" />
            )}
          </motion.button>

          <motion.button
            type="button"
            disabled={disabled}
            aria-label={hasContent ? 'Clear prompt' : 'Dismiss listening'}
            title={hasContent ? 'Clear' : 'Dismiss'}
            onClick={handleClearOrDismiss}
            whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.94 }}
            className={cx(
              'grid h-9 w-9 shrink-0 place-items-center rounded-full border backdrop-blur-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40 sm:h-10 sm:w-10',
              circleBtnClasses,
              'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
            )}
          >
            <X className="h-[17px] w-[17px]" strokeWidth={1.85} aria-hidden="true" />
          </motion.button>
        </div>
      </div>

      {/* Drag-and-drop overlay */}
      <AnimatePresence>
        {dragging && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className={cx(
              'pointer-events-none absolute inset-0 z-20 grid place-items-center rounded-[28px] ring-2 ring-dashed backdrop-blur-sm',
              dropOverlayClasses,
            )}
          >
            <span className="flex items-center gap-2 text-[13.5px] font-medium">
              <Paperclip className="h-4 w-4" aria-hidden="true" /> Drop files to attach
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CrystalPrompt;
