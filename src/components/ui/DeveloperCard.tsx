'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Zap } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  DeveloperCard — compact availability & hire card with tucked status tab,  */
/*  clipboard email copy feedback, illustrated portrait, and theme options.  */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export interface DeveloperCardProps {
  /** Role or title shown in the top-left corner. Default: `"Developer"`. */
  role?: string;
  /** Developer or creator full name. Default: `"Suraj Maurya"`. */
  name?: string;
  /** Optional company or handle suffix (e.g. `"EasyUI"` -> `"Suraj Maurya @ EasyUI"`). */
  organization?: string;
  /** Availability status label beside the status dot. Default: `"Available for Work"`. */
  statusText?: string;
  /** Controls status indicator color (`green` when available, `amber` when busy). Default: `true`. */
  available?: boolean;
  /** Local clock text shown top-right (used immediately before live sync if `liveClock` is true). Default: `"9:41pm"`. */
  time?: string;
  /** Update the top-right clock to the viewer's local time after mount. Default: `false`. */
  liveClock?: boolean;
  /** Contact email copied when clicking `Copy Email`. Default: `"suraj@easyui.site"`. */
  email?: string;
  /** Optional custom avatar image URL; renders an illustrated SVG portrait by default. */
  avatarUrl?: string;
  /** Accessible alt text for avatar image. */
  avatarAlt?: string;
  /** Primary button label. Default: `"Hire Me"`. */
  hireLabel?: string;
  /** Secondary copy button label. Default: `"Copy Email"`. */
  copyLabel?: string;
  /** Optional link for the primary `Hire Me` action. Renders an anchor tag when provided. */
  hireHref?: string;
  /** Callback fired when `Hire Me` is clicked (ignored if `hireHref` is set). */
  onHire?: () => void;
  /** Callback fired after email is copied. */
  onCopyEmail?: (email: string) => void;
  /** Text displayed inside the tucked bottom banner. Default: `"Currently High On Creativity"`. */
  bannerText?: string;
  /** Show or hide the tucked bottom banner. Default: `true`. */
  showBanner?: boolean;
  /** Surface theme: `"dark"` (signature black card), `"light"`, or `"auto"` (follows Tailwind `.dark`). Default: `"dark"`. */
  theme?: 'dark' | 'light' | 'auto';
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

function formatLocalTime(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? 'pm' : 'am';
  const h12 = hours % 12 || 12;
  return `${h12}:${String(minutes).padStart(2, '0')}${period}`;
}

function IllustratedPortrait() {
  return (
    <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
      <rect width="96" height="96" fill="#FFFFFF" />
      {/* Shirt / shoulders */}
      <path
        d="M17 96c2.5-15.5 14-24 31-24s28.5 8.5 31 24H17Z"
        fill="#3B7A4B"
        stroke="#111113"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M36 73.5c3.5 5 8 7.5 12 7.5s8.5-2.5 12-7.5"
        fill="none"
        stroke="#111113"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Neck */}
      <path
        d="M41.5 64v10.5c2 3.2 11 3.2 13 0V64"
        fill="#FFFFFF"
        stroke="#111113"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Ears */}
      <circle cx="29" cy="46.5" r="5" fill="#FFFFFF" stroke="#111113" strokeWidth="2.4" />
      <circle cx="67" cy="46.5" r="5" fill="#FFFFFF" stroke="#111113" strokeWidth="2.4" />
      {/* Face */}
      <path
        d="M30.5 39c0-11 7.8-18.5 17.5-18.5S65.5 28 65.5 39v9.5c0 10.5-7.8 18.5-17.5 18.5S30.5 59 30.5 48.5V39Z"
        fill="#FFFFFF"
        stroke="#111113"
        strokeWidth="2.4"
      />
      {/* Clean cropped hair */}
      <path
        d="M29.5 39.5c-0.8-10.8 6.8-21 18.5-21 11.7 0 19.3 10.2 18.5 21-2.5-6.2-8.2-9.5-18.5-9.5s-16 3.3-18.5 9.5Z"
        fill="#1E1E22"
        stroke="#111113"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Eyebrows */}
      <path d="M36 39c1.8-1 4.2-1 6 0" stroke="#111113" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M54 39c1.8-1 4.2-1 6 0" stroke="#111113" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* Glasses */}
      <rect
        x="34"
        y="41.5"
        width="11"
        height="8.5"
        rx="3"
        fill="none"
        stroke="#111113"
        strokeWidth="2.2"
      />
      <rect
        x="51"
        y="41.5"
        width="11"
        height="8.5"
        rx="3"
        fill="none"
        stroke="#111113"
        strokeWidth="2.2"
      />
      <path d="M45 45.5h6" stroke="#111113" strokeWidth="2" />
      <path d="M30.5 45h3.5M62 45h3.5" stroke="#111113" strokeWidth="2" />
      {/* Eyes */}
      <circle cx="39.5" cy="45.8" r="1.4" fill="#111113" />
      <circle cx="56.5" cy="45.8" r="1.4" fill="#111113" />
      {/* Subtle nose & warm smile */}
      <path d="M48 46.5v4.5c0 0.8 1 1.2 1.8 1.2" fill="none" stroke="#111113" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M43 56.5c2.2 2 6.8 2 9.5 0" fill="none" stroke="#111113" strokeWidth="2.1" strokeLinecap="round" />
      {/* Subtle blush dot */}
      <circle cx="36.5" cy="52.5" r="1.8" fill="#F9A8D4" opacity="0.65" />
    </svg>
  );
}

export const DeveloperCard: React.FC<DeveloperCardProps> = ({
  role = 'Developer',
  name = 'Suraj Maurya',
  organization,
  statusText = 'Available for Work',
  available = true,
  time = '9:41pm',
  liveClock = false,
  email = 'suraj@easyui.site',
  avatarUrl,
  avatarAlt,
  hireLabel = 'Hire Me',
  copyLabel = 'Copy Email',
  hireHref,
  onHire,
  onCopyEmail,
  bannerText = 'Currently High On Creativity',
  showBanner = true,
  theme = 'dark',
  className,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [hiredAck, setHiredAck] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [displayTime, setDisplayTime] = useState(time);
  const copyTimerRef = useRef<number | null>(null);
  const hireTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplayTime(time);
  }, [time]);

  useEffect(() => {
    if (!liveClock) return;
    const sync = () => setDisplayTime(formatLocalTime(new Date()));
    sync();
    const id = window.setInterval(sync, 30_000);
    return () => window.clearInterval(id);
  }, [liveClock]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (hireTimerRef.current) window.clearTimeout(hireTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      }
    } catch {
      /* ignore clipboard permission errors in restricted contexts */
    }
    setCopied(true);
    onCopyEmail?.(email);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleHireClick = () => {
    onHire?.();
    if (!hireHref) {
      setHiredAck(true);
      if (hireTimerRef.current) window.clearTimeout(hireTimerRef.current);
      hireTimerRef.current = window.setTimeout(() => setHiredAck(false), 1600);
    }
  };

  const headingName = organization ? `${name} @ ${organization}` : name;

  const cardSurfaceClasses =
    theme === 'light'
      ? 'bg-white text-neutral-900 ring-1 ring-black/[0.08]'
      : theme === 'auto'
        ? 'bg-white text-neutral-900 ring-1 ring-black/[0.08] dark:bg-[#050506] dark:text-white dark:ring-white/[0.1]'
        : 'bg-[#050506] text-white ring-1 ring-white/[0.1]';

  const mutedTextClasses =
    theme === 'light'
      ? 'text-neutral-500'
      : theme === 'auto'
        ? 'text-neutral-500 dark:text-neutral-400'
        : 'text-neutral-400';

  const secondaryBtnClasses =
    theme === 'light'
      ? 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200/80'
      : theme === 'auto'
        ? 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200/80 dark:bg-[#232326] dark:text-white dark:hover:bg-[#2D2D31]'
        : 'bg-[#232326] text-white hover:bg-[#2D2D31]';

  const titleClasses =
    theme === 'light'
      ? 'text-neutral-950'
      : theme === 'auto'
        ? 'text-neutral-950 dark:text-white'
        : 'text-white';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cx(
        'relative mx-auto w-full max-w-[356px] select-none font-sans',
        showBanner && 'pb-[36px]',
        className,
      )}
    >
      {/* Tucked Status Banner Drawer */}
      {showBanner && (
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: hovered ? 2 : 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.5 }}
          className="absolute inset-x-3 bottom-0 z-0 flex h-[60px] items-end justify-center rounded-b-[26px] bg-[#43B75B] px-4 pb-2.5 shadow-sm"
        >
          <span className="flex items-center gap-1.5 truncate text-[13px] font-medium tracking-[-0.01em] text-white">
            <Zap className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{bannerText}</span>
          </span>
        </motion.div>
      )}

      {/* Main Profile Card */}
      <div
        className={cx(
          'relative z-10 rounded-[28px] p-5 transition-colors duration-200',
          cardSurfaceClasses,
        )}
        style={{
          boxShadow: '0 14px 32px -16px rgba(0, 0, 0, 0.42)',
        }}
      >
        {/* Top Row: Role & Time */}
        <div className={cx('flex items-center justify-between gap-2 text-[13px]', mutedTextClasses)}>
          <span className="truncate font-normal tracking-[-0.01em]">{role}</span>
          <span className="shrink-0 font-normal tabular-nums tracking-[-0.01em]">
            {displayTime}
          </span>
        </div>

        {/* Profile Identity Row */}
        <div className="mt-3.5 flex items-center gap-3.5">
          <div className="h-[58px] w-[58px] shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-black/10 dark:ring-white/15">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={avatarAlt ?? name}
                className="h-full w-full object-cover"
              />
            ) : (
              <IllustratedPortrait />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className={cx(
                'truncate text-[18px] font-medium leading-snug tracking-[-0.02em]',
                titleClasses,
              )}
            >
              {headingName}
            </h3>

            <div className="mt-1 flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cx(
                  'h-2 w-2 shrink-0 rounded-full',
                  available ? 'bg-[#22EE3B]' : 'bg-amber-400',
                )}
              />
              <span className={cx('truncate text-[12px] tracking-[-0.01em]', mutedTextClasses)}>
                {statusText}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 min-[300px]:grid-cols-2">
          {hireHref ? (
            <motion.a
              href={hireHref}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.5 }}
              className="inline-flex h-[42px] items-center justify-center rounded-full bg-[#007AFF] px-4 text-[13.5px] font-medium tracking-[-0.01em] text-white transition-colors hover:bg-[#0A84FF] outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050506]"
            >
              {hireLabel}
            </motion.a>
          ) : (
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.5 }}
              onClick={handleHireClick}
              className="inline-flex h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#007AFF] px-4 text-[13.5px] font-medium tracking-[-0.01em] text-white transition-colors hover:bg-[#0A84FF] outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              {hiredAck ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Let&apos;s Talk</span>
                </>
              ) : (
                <span>{hireLabel}</span>
              )}
            </motion.button>
          )}

          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.5 }}
            onClick={handleCopy}
            aria-label={copied ? 'Email copied to clipboard' : `Copy ${email}`}
            className={cx(
              'inline-flex h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-[13.5px] font-medium tracking-[-0.01em] transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/50',
              secondaryBtnClasses,
            )}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <span>{copyLabel}</span>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default DeveloperCard;
