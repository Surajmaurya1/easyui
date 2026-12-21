'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  OtpCard — verification card featuring a live 3D orbital digit-sphere      */
/*  simulation inside a hairline ring, accessible multi-box OTP input, async  */
/*  verification states, and light/dark theme support.                        */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export type OtpCardStatus = 'idle' | 'verifying' | 'success' | 'error';
export type OtpCardTheme = 'auto' | 'light' | 'dark';

export interface OtpCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Number of digit input boxes. Default: `5`. */
  length?: number;
  /** Controlled OTP code string. */
  value?: string;
  /** Initial OTP code string when uncontrolled. Default: `""`. */
  defaultValue?: string;
  /** Fired whenever the joined OTP code changes. */
  onChange?: (code: string) => void;
  /** Fired once all boxes are filled. Return `false` or reject to show error state. */
  onComplete?: (code: string) => void | boolean | Promise<void | boolean>;

  /** Controlled verification status override. */
  status?: OtpCardStatus;
  /** Message displayed while verifying or on error/success. */
  statusMessage?: string;
  /** Card heading. Default: `"Enter the code"`. */
  title?: string;
  /** Supporting instructions below the heading. */
  description?: string;
  /** Help prompt prefix in the footer. Default: `"Need Help?"`. */
  helpLabel?: string;
  /** Clickable help action text. Default: `"Contact us"`. */
  helpLinkText?: string;
  /** Optional link URL for the help action. */
  helpHref?: string;
  /** Optional click callback for the help link button. */
  onHelpClick?: () => void;

  /** Simulation rotation speed multiplier (`0.2` to `3`). Default: `1`. */
  simulationSpeed?: number;
  /** Number of moving digits in the 3D sphere simulation (`80` to `420`). Default: `260`. */
  digitCount?: number;
  /** Diameter of the simulation circle in pixels. Default: `204`. */
  orbSize?: number;
  /** Pause the canvas simulation loop (for example when offscreen). Default: `false`. */
  paused?: boolean;

  /** Focus the first empty digit box on mount. Default: `false`. */
  autoFocus?: boolean;
  /** Disable all OTP digit boxes. Default: `false`. */
  disabled?: boolean;
  /** Surface theme: `"auto"` (follows Tailwind `.dark`), `"light"`, or `"dark"`. Default: `"auto"`. */
  theme?: OtpCardTheme;
  /** Accent color for success ring/badge feedback. Default: `"#22C55E"`. */
  successColor?: string;
  /** Reset handler called when clicking retry after success/error. */
  onReset?: () => void;
  className?: string;
}

interface OrbDigit {
  theta: number;
  phi: number;
  shell: number;
  twist: number;
  speedMul: number;
  sizeMul: number;
  digit: string;
  mutateIn: number;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const DIGIT_RE = /^[0-9]$/;

// Deterministic PRNG so SSR/hydration and particle distribution stay clean & balanced
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildOrbDigits(count: number): OrbDigit[] {
  const rng = createRng(41907);
  const safeCount = Math.round(clamp(count, 80, 420));
  const list: OrbDigit[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < safeCount; i += 1) {
    // Nested concentric shells with spiral arms create the twisted tunnel depth from the design
    const frac = (i + 0.5) / safeCount;
    const arm = i % 6;
    const shell =
      i % 5 === 0
        ? 0.38 + rng() * 0.24
        : i % 3 === 0
          ? 0.64 + rng() * 0.18
          : 0.8 + rng() * 0.17;
    const phi = Math.acos(1 - 2 * frac);
    const theta = golden * i + arm * 0.42 + (rng() - 0.5) * 0.22;

    list.push({
      theta,
      phi,
      shell,
      twist: 0.85 + rng() * 0.55,
      speedMul: 0.72 + rng() * 0.62,
      sizeMul: 0.82 + rng() * 0.42,
      digit: String(Math.floor(rng() * 10)),
      mutateIn: 0.25 + rng() * 2.2,
    });
  }
  return list;
}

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
  return [34, 197, 94];
}

export const OtpCard: React.FC<OtpCardProps> = ({
  length = 5,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  status,
  statusMessage,
  title = 'Enter the code',
  description = 'We sent you a code to your email, please enter to verify your address.',
  helpLabel = 'Need Help?',
  helpLinkText = 'Contact us',
  helpHref,
  onHelpClick,
  simulationSpeed = 1,
  digitCount = 260,
  orbSize = 204,
  paused = false,
  autoFocus = false,
  disabled = false,
  theme = 'auto',
  successColor = '#22C55E',
  onReset,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const safeLen = Math.max(3, Math.min(8, Math.round(length)));
  const prefersReducedMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const lastSubmittedRef = useRef<string | null>(null);

  const isControlled = value !== undefined;
  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: safeLen }, (_, i) => (value ?? defaultValue)[i] ?? ''),
  );
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [poppedIndex, setPoppedIndex] = useState<number | null>(null);
  const [internalStatus, setInternalStatus] = useState<OtpCardStatus>('idle');
  const [isInViewport, setIsInViewport] = useState(true);
  const [detectedDark, setDetectedDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const activeStatus = status ?? internalStatus;
  const isLocked = disabled || activeStatus === 'verifying' || activeStatus === 'success';

  // Keep internal digits synced with controlled value or length changes
  useEffect(() => {
    if (isControlled) {
      setDigits(Array.from({ length: safeLen }, (_, i) => value?.[i] ?? ''));
    } else {
      setDigits((prev) => Array.from({ length: safeLen }, (_, i) => prev[i] ?? ''));
    }
  }, [value, safeLen, isControlled]);

  // Autofocus first empty box when requested
  useEffect(() => {
    if (!autoFocus || isLocked) return;
    const firstEmpty = digits.findIndex((d) => !d);
    const idx = firstEmpty === -1 ? safeLen - 1 : firstEmpty;
    inputRefs.current[idx]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus]);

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
  const successRgb = useMemo(() => hexToRgb(successColor), [successColor]);

  // Track viewport visibility so offscreen cards pause animation automatically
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

  // Imperative simulation references (zero React re-renders per frame)
  const orbParticlesRef = useRef<OrbDigit[]>([]);
  const pointerTiltTargetRef = useRef({ x: 0, y: 0 });
  const pointerTiltCurrentRef = useRef({ x: 0, y: 0 });
  const impulseRef = useRef(0);
  const rotAngleRef = useRef(0);
  const simStateRef = useRef({
    status: activeStatus,
    isDark,
    speed: clamp(simulationSpeed, 0.2, 3),
    orbSize: clamp(orbSize, 130, 260),
    paused,
    reducedMotion: prefersReducedMotion,
    isInViewport,
    successRgb,
  });

  simStateRef.current = {
    status: activeStatus,
    isDark,
    speed: clamp(simulationSpeed, 0.2, 3),
    orbSize: clamp(orbSize, 130, 260),
    paused,
    reducedMotion: prefersReducedMotion,
    isInViewport,
    successRgb,
  };

  useEffect(() => {
    orbParticlesRef.current = buildOrbDigits(digitCount);
  }, [digitCount]);

  // 3D Orbital Digit-Sphere Simulation Canvas
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    if (orbParticlesRef.current.length === 0) {
      orbParticlesRef.current = buildOrbDigits(digitCount);
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    const syncSize = () => {
      const w = container.clientWidth || container.getBoundingClientRect().width;
      const h = container.clientHeight || container.getBoundingClientRect().height;
      if (w <= 0 || h <= 0) return;
      dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      width = w;
      height = h;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
    };

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    const drawFrame = (dt: number, elapsed: number) => {
      if (width <= 0 || height <= 0) return;
      const {
        status: curStatus,
        isDark: darkMode,
        speed,
        orbSize: desiredOrb,
        reducedMotion,
        successRgb: [sr, sg, sb],
      } = simStateRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Fit orb gracefully inside card width and anchor vertically to top so status text never shifts it
      const radius = Math.min(desiredOrb * 0.5, width * 0.34);
      const centerX = width * 0.5;
      const centerY = radius + 30;

      // Smooth pointer parallax tilt
      const tiltLerp = 1 - Math.exp(-8 * dt);
      pointerTiltCurrentRef.current.x +=
        (pointerTiltTargetRef.current.x - pointerTiltCurrentRef.current.x) * tiltLerp;
      pointerTiltCurrentRef.current.y +=
        (pointerTiltTargetRef.current.y - pointerTiltCurrentRef.current.y) * tiltLerp;

      // Keystroke impulse decay
      impulseRef.current *= Math.exp(-4.5 * dt);
      if (impulseRef.current < 0.005) impulseRef.current = 0;

      // Determine tint rgb based on theme + status
      const [br, bg, bb]: [number, number, number] =
        curStatus === 'success'
          ? [sr, sg, sb]
          : curStatus === 'error'
            ? [244, 63, 94]
            : darkMode
              ? [255, 255, 255]
              : [17, 17, 19];

      // Soft radial core glow inside the sphere
      const coreGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        radius * 0.04,
        centerX,
        centerY,
        radius,
      );
      if (darkMode) {
        coreGlow.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, ${(0.075 + impulseRef.current * 0.08).toFixed(3)})`);
        coreGlow.addColorStop(0.55, `rgba(${br}, ${bg}, ${bb}, 0.018)`);
        coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0.26)');
      } else {
        coreGlow.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, ${(0.045 + impulseRef.current * 0.05).toFixed(3)})`);
        coreGlow.addColorStop(0.7, 'rgba(255, 255, 255, 0)');
        coreGlow.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0.06)`);
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fillStyle = coreGlow;
      ctx.fill();
      ctx.clip();

      // Rotation speeds react to state and keystroke impulses
      const stateRate =
        curStatus === 'verifying'
          ? 2.15
          : curStatus === 'success'
            ? 0.28
            : curStatus === 'error'
              ? 1.3
              : 0.62;
      if (!reducedMotion) {
        rotAngleRef.current += dt * speed * (stateRate + impulseRef.current * 1.45);
      }
      const rotY = rotAngleRef.current;
      const rotX =
        0.42 +
        (reducedMotion ? 0 : Math.sin(elapsed * 0.42 * speed) * 0.22) +
        pointerTiltCurrentRef.current.y * 0.38;
      const rotZ =
        (reducedMotion ? 0.2 : Math.cos(elapsed * 0.28 * speed) * 0.24) +
        pointerTiltCurrentRef.current.x * 0.3;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosZ = Math.cos(rotZ);
      const sinZ = Math.sin(rotZ);
      const fov = 2.6;

      // Project every digit on the 3D twisted sphere
      const particles = orbParticlesRef.current;
      const projected: Array<{ px: number; py: number; z: number; size: number; alpha: number; digit: string }> =
        new Array(particles.length);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!reducedMotion) {
          p.mutateIn -= dt * (curStatus === 'verifying' ? 2.8 : 1 + impulseRef.current * 2.2);
          if (p.mutateIn <= 0) {
            p.digit = String((Number(p.digit) + 1 + Math.floor(Math.random() * 7)) % 10);
            p.mutateIn = 0.28 + Math.random() * 1.9;
          }
        }

        // Helical twist creates the sweeping curved ribbons of digits seen inside the orb
        const sinPhi = Math.sin(p.phi);
        const rawY = Math.cos(p.phi);
        const swirl = rotY * p.speedMul + rawY * p.twist * 1.85;
        const theta = p.theta + swirl;

        const sx = sinPhi * Math.cos(theta) * p.shell;
        const sy = rawY * p.shell;
        const sz = sinPhi * Math.sin(theta) * p.shell;

        // Tilt X
        const y1 = sy * cosX - sz * sinX;
        const z1 = sy * sinX + sz * cosX;

        // Tilt Z
        const x2 = sx * cosZ - y1 * sinZ;
        const y2 = sx * sinZ + y1 * cosZ;

        const perspective = fov / (fov - z1);
        const px = centerX + x2 * radius * 0.94 * perspective;
        const py = centerY + y2 * radius * 0.94 * perspective;

        const depthNorm = clamp((z1 + 1) * 0.5, 0, 1);
        const radialNorm = Math.hypot(px - centerX, py - centerY) / Math.max(radius, 1);
        const rimSoft = clamp(1.06 - Math.pow(radialNorm, 4.2) * 0.45, 0.22, 1);

        const size = (5.4 + Math.pow(depthNorm, 1.35) * 6.8) * p.sizeMul;
        const baseAlpha = darkMode
          ? 0.14 + Math.pow(depthNorm, 1.7) * 0.84
          : 0.14 + Math.pow(depthNorm, 1.55) * 0.78;
        const alpha = clamp(baseAlpha * rimSoft + impulseRef.current * depthNorm * 0.16, 0.08, 0.98);

        projected[i] = { px, py, z: z1, size, alpha, digit: p.digit };
      }

      // Painter's algorithm: draw back-to-front so foreground numbers read sharply
      projected.sort((a, b) => a.z - b.z);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < projected.length; i += 1) {
        const d = projected[i];
        ctx.font = `${d.z > 0.25 ? 600 : 400} ${d.size.toFixed(1)}px "Geist", "Geist Sans", sans-serif`;
        ctx.fillStyle = `rgba(${br}, ${bg}, ${bb}, ${d.alpha.toFixed(3)})`;
        ctx.fillText(d.digit, d.px, d.py);
      }

      // Subtle bright central focal dot inside the vortex
      const dotPulse = reducedMotion ? 1 : 0.85 + 0.2 * Math.sin(elapsed * 2.8);
      ctx.beginPath();
      ctx.arc(centerX, centerY, (1.9 + impulseRef.current * 1.1) * dotPulse, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${br}, ${bg}, ${bb}, ${(darkMode ? 0.92 : 0.78).toFixed(3)})`;
      ctx.fill();

      ctx.restore();

      // Razor-thin circular enclosing rim
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.lineWidth = curStatus === 'verifying' || curStatus === 'success' ? 1.5 : 1;
      const rimAlpha =
        curStatus === 'success' || curStatus === 'error'
          ? 0.9
          : darkMode
            ? 0.68 + impulseRef.current * 0.25
            : 0.28 + impulseRef.current * 0.22;
      ctx.strokeStyle = `rgba(${br}, ${bg}, ${bb}, ${Math.min(1, rimAlpha).toFixed(3)})`;
      ctx.stroke();

      // Subtle orbital arc sweep while verifying
      if (curStatus === 'verifying' && !reducedMotion) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + 3.5, elapsed * 3.4, elapsed * 3.4 + Math.PI * 0.55);
        ctx.strokeStyle = `rgba(${br}, ${bg}, ${bb}, ${darkMode ? 0.9 : 0.75})`;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    };

    let rafId = 0;
    const startMs = performance.now();
    let lastMs = startMs;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;
      const elapsed = (now - startMs) * 0.001;

      const { reducedMotion, paused: isPaused, isInViewport: visible } = simStateRef.current;
      if (reducedMotion || isPaused || !visible) {
        drawFrame(0, 0);
        return;
      }

      drawFrame(dt, elapsed);
      rafId = requestAnimationFrame(tick);
    };

    if (simStateRef.current.reducedMotion || simStateRef.current.paused || !simStateRef.current.isInViewport) {
      drawFrame(0, 0);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [prefersReducedMotion, paused, isInViewport, isDark, digitCount, orbSize, activeStatus, successRgb]);

  const emitCode = useCallback(
    async (next: string[]) => {
      const joined = next.join('');
      onChange?.(joined);

      if (joined.length === safeLen && next.every(Boolean)) {
        if (lastSubmittedRef.current === joined) return;
        lastSubmittedRef.current = joined;
        impulseRef.current = 1;

        if (!onComplete) return;
        if (status === undefined) setInternalStatus('verifying');
        try {
          const result = await onComplete(joined);
          if (status === undefined) {
            setInternalStatus(result === false ? 'error' : 'success');
          }
        } catch {
          if (status === undefined) setInternalStatus('error');
        }
      } else {
        lastSubmittedRef.current = null;
        if (status === undefined && internalStatus === 'error') {
          setInternalStatus('idle');
        }
      }
    },
    [onChange, onComplete, safeLen, status, internalStatus],
  );

  const setDigitAt = (index: number, char: string) => {
    const next = [...digits];
    next[index] = char;
    if (!isControlled) setDigits(next);
    setPoppedIndex(char ? index : null);
    if (char) impulseRef.current = Math.min(1, impulseRef.current + 0.55);
    void emitCode(next);
  };

  const handleChange = (index: number, raw: string) => {
    if (isLocked) return;
    const onlyDigits = raw.replace(/\D/g, '');
    if (!onlyDigits) {
      setDigitAt(index, '');
      return;
    }

    // Handle multi-character autofill or rapid typing gracefully
    if (onlyDigits.length > 1) {
      const next = [...digits];
      let cursor = index;
      for (const ch of onlyDigits) {
        if (cursor >= safeLen) break;
        next[cursor] = ch;
        cursor += 1;
      }
      if (!isControlled) setDigits(next);
      impulseRef.current = Math.min(1, impulseRef.current + 0.75);
      setPoppedIndex(Math.min(cursor - 1, safeLen - 1));
      inputRefs.current[Math.min(cursor, safeLen - 1)]?.focus();
      void emitCode(next);
      return;
    }

    const char = onlyDigits.slice(-1);
    if (!DIGIT_RE.test(char)) return;
    setDigitAt(index, char);
    if (index < safeLen - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isLocked) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (digits[index]) {
        setDigitAt(index, '');
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        setDigitAt(index - 1, '');
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < safeLen - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      inputRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      inputRefs.current[safeLen - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, safeLen);
    if (!pasted) return;
    e.preventDefault();

    const next = Array.from({ length: safeLen }, (_, i) => pasted[i] ?? '');
    if (!isControlled) setDigits(next);
    impulseRef.current = 1;
    setPoppedIndex(pasted.length - 1);
    inputRefs.current[Math.min(pasted.length, safeLen - 1)]?.focus();
    void emitCode(next);
  };

  const handleReset = () => {
    lastSubmittedRef.current = null;
    const empty = Array.from({ length: safeLen }, () => '');
    if (!isControlled) setDigits(empty);
    if (status === undefined) setInternalStatus('idle');
    onChange?.('');
    onReset?.();
    requestAnimationFrame(() => inputRefs.current[0]?.focus());
  };

  // Visual theme tokens
  const cardClasses =
    theme === 'light'
      ? 'bg-white border-black/[0.08] text-[#111113] shadow-[0_2px_10px_rgba(15,15,20,0.05),0_26px_60px_-28px_rgba(15,15,20,0.18)]'
      : theme === 'dark'
        ? 'bg-[#050506] border-white/[0.09] text-[#F4F4F5] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.92)]'
        : 'bg-white border-black/[0.08] text-[#111113] shadow-[0_2px_10px_rgba(15,15,20,0.05),0_26px_60px_-28px_rgba(15,15,20,0.18)] dark:bg-[#050506] dark:border-white/[0.09] dark:text-[#F4F4F5] dark:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.92)]';

  const subtitleClasses =
    theme === 'light'
      ? 'text-[#71717A]'
      : theme === 'dark'
        ? 'text-[#7A7A82]'
        : 'text-[#71717A] dark:text-[#7A7A82]';

  const boxBaseClasses =
    theme === 'light'
      ? 'bg-[#FAFAFB] text-[#111113] border-black/[0.15] hover:border-black/[0.3]'
      : theme === 'dark'
        ? 'bg-[#070709]/80 text-[#9A9AA3] border-white/[0.16] hover:border-white/[0.32]'
        : 'bg-[#FAFAFB] text-[#111113] border-black/[0.15] hover:border-black/[0.3] dark:bg-[#070709]/80 dark:text-[#9A9AA3] dark:border-white/[0.16] dark:hover:border-white/[0.32]';

  const boxActiveClasses =
    theme === 'light'
      ? 'border-[#111113] text-[#111113] bg-white'
      : theme === 'dark'
        ? 'border-white text-white bg-[#0A0A0D]'
        : 'border-[#111113] text-[#111113] bg-white dark:border-white dark:text-white dark:bg-[#0A0A0D]';

  const helpTextClasses =
    theme === 'light'
      ? 'text-[#71717A]'
      : theme === 'dark'
        ? 'text-[#6A6A72]'
        : 'text-[#71717A] dark:text-[#6A6A72]';

  const helpLinkClasses =
    theme === 'light'
      ? 'text-[#3F3F46] hover:text-[#111113]'
      : theme === 'dark'
        ? 'text-[#B4B4BC] hover:text-white'
        : 'text-[#3F3F46] hover:text-[#111113] dark:text-[#B4B4BC] dark:hover:text-white';

  const spacerHeight = Math.round(clamp(orbSize, 130, 260) + 34);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`${title} verification`}
      onPointerMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          pointerTiltTargetRef.current = {
            x: clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1),
            y: clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1),
          };
        }
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        pointerTiltTargetRef.current = { x: 0, y: 0 };
        onPointerLeave?.(e);
      }}
      className={cx(
        'relative mx-auto flex w-full max-w-[356px] flex-col items-center overflow-hidden rounded-[28px] border px-6 pb-6 pt-5 font-sans antialiased transition-colors duration-200 sm:px-7 sm:pb-7 sm:pt-6',
        cardClasses,
        disabled && 'opacity-65',
        className,
      )}
      style={style}
      {...rest}
    >
      {/* Full-card simulation canvas (3D orbital digit sphere) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 block h-full w-full"
      />

      {/* Reserved vertical space matching the centered orbital simulation circle */}
      <div aria-hidden="true" style={{ height: `${spacerHeight}px` }} className="w-full shrink-0" />

      {/* Heading & instructions */}
      <div className="relative z-10 flex w-full flex-col items-center text-center">
        <h3 className="text-[28px] font-normal leading-tight tracking-[-0.03em] sm:text-[31px]">
          {activeStatus === 'success' ? 'Code verified' : title}
        </h3>
        <p className={cx('mt-2 max-w-[260px] text-[12.5px] leading-[1.45] sm:text-[13px]', subtitleClasses)}>
          {statusMessage ??
            (activeStatus === 'success'
              ? 'Your email address has been confirmed.'
              : activeStatus === 'error'
                ? 'That code did not match. Please try again.'
                : activeStatus === 'verifying'
                  ? 'Checking your verification code...'
                  : description)}
        </p>

        {/* OTP Digit Boxes */}
        <motion.div
          role="group"
          aria-label="One-time passcode"
          animate={
            activeStatus === 'error' && !prefersReducedMotion
              ? { x: [0, -7, 7, -5, 5, -2, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.36, ease: 'easeOut' }}
          className="mt-6 flex w-full items-center justify-center gap-2 sm:gap-2.5"
        >
          {Array.from({ length: safeLen }).map((_, i) => {
            const isFocused = focusedIndex === i;
            const hasVal = Boolean(digits[i]);
            return (
              <motion.input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                maxLength={safeLen}
                disabled={isLocked}
                value={digits[i] ?? ''}
                aria-label={`Digit ${i + 1} of ${safeLen}`}
                aria-invalid={activeStatus === 'error'}
                onFocus={(e) => {
                  setFocusedIndex(i);
                  e.target.select();
                }}
                onBlur={() => setFocusedIndex((prev) => (prev === i ? null : prev))}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                animate={
                  !prefersReducedMotion && poppedIndex === i
                    ? { scale: [1, 1.07, 1] }
                    : { scale: 1 }
                }
                transition={{ type: 'spring', stiffness: 460, damping: 26 }}
                className={cx(
                  'h-[54px] w-[46px] rounded-[11px] border text-center font-sans text-[19px] font-normal tabular-nums caret-current transition-[border-color,background-color,color] duration-150 focus:outline-none focus-visible:outline-none focus-visible:ring-0 sm:h-[58px] sm:w-[49px] sm:text-[20px]',
                  activeStatus === 'error'
                    ? 'border-rose-500/80 text-rose-500'
                    : activeStatus === 'success'
                      ? 'bg-transparent'
                      : isFocused
                        ? cx('border-[1.5px]', boxActiveClasses)
                        : hasVal
                          ? cx(boxBaseClasses, isDark ? 'text-[#C4C4CC]' : 'text-[#18181B]')
                          : boxBaseClasses,
                  'disabled:cursor-not-allowed',
                )}
                style={
                  activeStatus === 'success'
                    ? { borderColor: successColor, color: successColor }
                    : undefined
                }
              />
            );
          })}
        </motion.div>

        {/* Subtle status / reset affordance */}
        <AnimatePresence initial={false}>
          {(activeStatus === 'verifying' || activeStatus === 'success' || activeStatus === 'error') && (
            <motion.div
              key={activeStatus}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.16 }}
              className="mt-4 flex items-center justify-center gap-2 text-xs"
            >
              {activeStatus === 'verifying' && (
                <span className={cx('inline-flex items-center gap-1.5', subtitleClasses)}>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Verifying…
                </span>
              )}
              {activeStatus === 'success' && (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: successColor }}
                  >
                    <Check className="h-3 w-3" strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className={cx(
                      'cursor-pointer underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                      helpLinkClasses,
                    )}
                  >
                    Enter another code
                  </button>
                </span>
              )}
              {activeStatus === 'error' && (
                <button
                  type="button"
                  onClick={handleReset}
                  className={cx(
                    'cursor-pointer underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rose-500/60',
                    theme === 'light'
                      ? 'text-rose-600 hover:text-rose-700'
                      : theme === 'dark'
                        ? 'text-rose-400 hover:text-rose-300'
                        : 'text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300',
                  )}
                >
                  Clear & retry
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer help row */}
        {(helpLabel || helpLinkText) && (
          <p className={cx('mt-7 text-[11.5px]', helpTextClasses)}>
            {helpLabel}{' '}
            {helpHref ? (
              <a
                href={helpHref}
                onClick={onHelpClick}
                className={cx(
                  'underline underline-offset-[3px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                  helpLinkClasses,
                )}
              >
                {helpLinkText}
              </a>
            ) : (
              <button
                type="button"
                onClick={onHelpClick}
                className={cx(
                  'cursor-pointer underline underline-offset-[3px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                  helpLinkClasses,
                )}
              >
                {helpLinkText}
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  );
};

export default OtpCard;
