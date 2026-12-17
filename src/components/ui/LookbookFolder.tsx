'use client';

import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  LookbookFolder — frosted translucent lookbook dossier with metallic       */
/*  paperclip, binder clip, ribbed spine, and slanted inner sheets. Clicking  */
/*  hinges open the cover to reveal a minimal aged lined book page showing    */
/*  the message provided via props.                                           */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export interface LookbookFolderProps {
  /** Primary drop title on the cover and inside page header. Default: `"DROP 01"`. */
  title?: string;
  /** Subtitle line 1 on the frosted cover. Default: `"UNISEX CLOTHING COLLECTION"`. */
  subtitle?: string;
  /** Subtitle line 2 / location & year. Default: `"NEW YORK · 2026"`. */
  locationLine?: string;
  /** Micro tagline at bottom-left of cover. Default: `"MADE TO MOVE FREELY"`. */
  tagline?: string;
  /** Message displayed on the aged lined book page inside. Default: `"Welcome to EasyUI"`. */
  message?: string;
  /** Optional subtle signature or caption beneath the message. */
  signature?: string;
  /** Optional custom React content rendered beneath/instead of the message text. */
  children?: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. Default: `false`. */
  defaultOpen?: boolean;
  /** Open state change callback. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

function SilverPaperclip({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 36 88"
      className="h-[72px] w-[30px] overflow-visible sm:h-[80px] sm:w-[33px]"
      aria-hidden="true"
      style={{ filter: 'drop-shadow(1px 3px 3px rgba(0, 0, 0, 0.45))' }}
    >
      <defs>
        <linearGradient id={`${uid}-clip-chrome`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="28%" stopColor="#94A3B8" />
          <stop offset="56%" stopColor="#FFFFFF" />
          <stop offset="82%" stopColor="#475569" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>
      {/* Back wire tucked behind top folder edge */}
      <path
        d="M 10 18 V 11 A 7.5 7.5 0 0 1 25 11 V 19"
        fill="none"
        stroke={`url(#${uid}-clip-chrome)`}
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.88"
      />
      {/* Front main double-loop chrome paperclip */}
      <path
        d="M 10 17 V 67 A 7.5 7.5 0 0 0 25 67 V 18 A 5.2 5.2 0 0 0 14.6 18 V 58 A 2.6 2.6 0 0 0 19.8 58 V 24"
        fill="none"
        stroke={`url(#${uid}-clip-chrome)`}
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BinderClip({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 92 52"
      className="h-[46px] w-[82px] overflow-visible sm:h-[50px] sm:w-[90px]"
      aria-hidden="true"
      style={{ filter: 'drop-shadow(-2px 4px 5px rgba(0, 0, 0, 0.5))' }}
    >
      <defs>
        <linearGradient id={`${uid}-handle-wire`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="32%" stopColor="#64748B" />
          <stop offset="68%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`${uid}-clamp-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3A3D42" />
          <stop offset="28%" stopColor="#141518" />
          <stop offset="60%" stopColor="#090A0C" />
          <stop offset="74%" stopColor="#52565E" />
          <stop offset="100%" stopColor="#0A0B0D" />
        </linearGradient>
      </defs>

      {/* Chrome wire grip loop extending left onto cover */}
      <path
        d="M 60 19 L 28 21 C 14 22, 10 11, 16 10 C 21 9, 24 18, 25 26 C 24 34, 21 43, 16 42 C 10 41, 14 30, 28 31 L 60 33"
        fill="none"
        stroke={`url(#${uid}-handle-wire)`}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Clamp metallic wedge body on right border */}
      <path
        d="M 55 10 L 82 7 C 84.5 7, 86 9, 86 12 V 40 C 86 43, 84.5 45, 82 45 L 55 42 C 53 41.5, 52 39, 52 36 V 16 C 52 13, 53 10.5, 55 10 Z"
        fill={`url(#${uid}-clamp-body)`}
      />
      <rect x="75" y="7" width="11" height="38" rx="3" fill="#0B0C0E" />
      <line x1="75" y1="8.5" x2="75" y2="43.5" stroke="#94A3B8" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="58" cy="18" r="2.2" fill="#475569" opacity="0.7" />
      <circle cx="58" cy="34" r="2.2" fill="#475569" opacity="0.7" />
    </svg>
  );
}

function OutOfOrderWordmark({ uid, tone = 'chrome' }: { uid: string; tone?: 'chrome' | 'ink' }) {
  return (
    <svg
      viewBox="0 0 210 52"
      className="h-[26px] w-auto sm:h-[30px]"
      aria-label="Out of Order"
    >
      <defs>
        <linearGradient id={`${uid}-chrome-type`} x1="0" y1="0" x2="1" y2="1">
          {tone === 'ink' ? (
            <>
              <stop offset="0%" stopColor="#1B464F" />
              <stop offset="40%" stopColor="#4F7982" />
              <stop offset="70%" stopColor="#0E2E35" />
              <stop offset="100%" stopColor="#356069" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="30%" stopColor="#94A3B8" />
              <stop offset="52%" stopColor="#E2E8F0" />
              <stop offset="76%" stopColor="#475569" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </>
          )}
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke={`url(#${uid}-chrome-type)`}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M 18 28 C 12 20, 22 10, 34 15 C 44 19, 41 34, 30 37 C 21 39, 14 33, 18 28 Z"
          strokeWidth="4.2"
        />
        <path d="M 45 24 C 45 36, 56 36, 56 23 M 62 12 V 36 M 57 20 H 67" strokeWidth="3.4" />
        <path d="M 78 26 C 74 20, 86 19, 86 27 C 86 35, 74 35, 78 26 Z" strokeWidth="3.2" />
        <path d="M 96 15 C 93 11, 90 15, 92 38 M 88 24 H 99" strokeWidth="3.2" />
        <path
          d="M 114 25 C 110 14, 126 11, 134 18 C 141 25, 133 38, 121 37 C 113 36, 110 29, 114 25 Z"
          strokeWidth="4"
        />
        <path
          d="M 141 22 C 143 28, 143 35, 142 36 C 143 26, 149 20, 154 23 M 166 12 V 36 M 166 26 C 158 21, 155 34, 165 34"
          strokeWidth="3.3"
        />
        <path
          d="M 173 27 C 179 25, 183 22, 178 20 C 171 18, 170 35, 181 33 M 189 22 C 190 27, 190 34, 189 36 C 191 26, 196 20, 202 22"
          strokeWidth="3.2"
        />
        <path d="M 28 38 C 34 44, 52 40, 62 36" strokeWidth="1.8" opacity="0.85" />
        <path d="M 122 37 C 134 43, 158 41, 186 35" strokeWidth="1.8" opacity="0.85" />
        <circle cx="94" cy="42" r="1.8" fill={tone === 'ink' ? '#2A555E' : '#CBD5E1'} stroke="none" />
        <circle cx="195" cy="39" r="1.6" fill={tone === 'ink' ? '#1B464F' : '#E2E8F0'} stroke="none" />
      </g>
    </svg>
  );
}

export const LookbookFolder: React.FC<LookbookFolderProps> = ({
  title = 'DROP 01',
  subtitle = 'UNISEX CLOTHING COLLECTION',
  locationLine = 'NEW YORK · 2026',
  tagline = 'MADE TO MOVE FREELY',
  message = 'Welcome to EasyUI',
  signature,
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const [hovered, setHovered] = useState(false);

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div
      className={cx(
        'relative mx-auto w-full max-w-[336px] px-4 py-4 font-sans select-none',
        className,
      )}
    >
      <div
        className="relative aspect-[3/4] w-full"
        style={{ perspective: 1400 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Bottom-Right Die-Cut Folder Tab */}
        <div
          aria-hidden="true"
          className="absolute right-[-11px] bottom-[6%] top-[56%] z-0 w-[24px] rounded-r-[7px] border border-white/15 shadow-md"
          style={{
            background: 'linear-gradient(160deg, #5AA6B0 0%, #245A62 55%, #4B98A2 100%)',
          }}
        />

        {/* Rear Slanted Inner Paper Stack (peeking top, bottom, and right) */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[6%] top-[-11px] bottom-[-6px] z-0 rounded-[4px] border border-slate-900/12 bg-[#DCE6F0] shadow-sm transition-transform duration-300 dark:border-white/15"
          style={{
            transform: isOpen ? 'rotate(-0.5deg)' : 'rotate(-1.8deg)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-[-9px] left-[12%] top-[-7px] bottom-[-4px] z-0 rounded-[4px] border border-slate-900/12 bg-[#E9F0F6] shadow-sm transition-transform duration-300 dark:border-white/15"
          style={{
            transform: isOpen ? 'rotate(0.4deg)' : 'rotate(1.4deg)',
          }}
        />

        {/* Back Folder Base (shares exact cyan-teal binder shell & ribbed spine when opened) */}
        <div
          className="absolute inset-0 z-10 overflow-hidden rounded-[8px] border border-white/20 shadow-[0_22px_48px_-14px_rgba(0,0,0,0.5)]"
          style={{
            background:
              'linear-gradient(150deg, rgba(64, 134, 144, 0.92) 0%, #09252B 38%, #061C22 72%, #2B727C 100%)',
          }}
        >
          {/* Left Ribbed Spine Preserved Inside Open Folder */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[14.5%] border-r border-black/30"
            style={{
              background:
                'linear-gradient(90deg, rgba(220,245,248,0.68) 0%, rgba(114,174,182,0.48) 18%, rgba(21,66,73,0.45) 34%, rgba(188,232,237,0.6) 54%, rgba(20,58,64,0.5) 74%, rgba(162,218,225,0.45) 90%, rgba(12,42,48,0.45) 100%)',
            }}
          >
            <div className="absolute inset-y-0 left-[38%] w-px bg-white/30" />
            <div className="absolute inset-y-0 left-[72%] w-px bg-black/25" />
          </div>

          {/* Matching Light Ice-Cyan Ruled Archival Page Inside */}
          <div
            className={cx(
              'absolute top-[10px] right-[10px] bottom-[10px] left-[16.5%] flex flex-col overflow-hidden rounded-[4px] border border-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_18px_rgba(0,0,0,0.3)] transition-opacity duration-200',
              isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
            )}
            style={{
              backgroundColor: '#EBF4F6',
              backgroundImage: [
                'radial-gradient(ellipse at 50% 42%, transparent 48%, rgba(56, 114, 124, 0.14) 100%)',
                'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(16, 74, 84, 0.13) 27px, rgba(16, 74, 84, 0.13) 28px)',
              ].join(', '),
              backgroundPosition: '0 0, 0 26px',
            }}
          >
            {/* Subtle vertical ruled margin line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[22px] w-px bg-teal-900/20"
            />

            {/* Inside Header matching outer typography */}
            <div className="flex items-start justify-between gap-2 pl-[34px] pr-3 pt-[14px]">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#113A42]">
                  {title}
                </p>
                <p className="mt-0.5 truncate text-[6.5px] font-medium uppercase tracking-[0.15em] text-[#45727B]">
                  {subtitle}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close folder"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                }}
                className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#45727B] transition-colors hover:bg-teal-900/10 hover:text-[#0B2930] outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Ruled Book Lines Message Area */}
            <div
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false);
              }}
              className="flex flex-1 flex-col justify-between pb-3 pl-[34px] pr-4 pt-[12px]"
            >
              <div className="select-text">
                <p className="whitespace-pre-line text-[14.5px] font-normal leading-[28px] tracking-[-0.01em] text-[#0B2930]">
                  {message}
                </p>
                {children && (
                  <div className="mt-[28px] text-[13px] leading-[28px] text-[#28535C]">
                    {children}
                  </div>
                )}
              </div>

              <div className="flex items-end justify-between gap-2 pt-2">
                <span className="pb-0.5 text-[6px] font-medium uppercase tracking-[0.14em] text-[#45727B]">
                  {signature ?? tagline}
                </span>
                <div className="origin-bottom-right scale-75 opacity-80">
                  <OutOfOrderWordmark uid={`${uid}-inside`} tone="ink" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Front Hinged Frosted Translucent Poly Cover (1:1 closed dossier appearance) */}
        <motion.button
          type="button"
          aria-expanded={isOpen}
          aria-label={`Open ${title} folder`}
          tabIndex={isOpen ? -1 : 0}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => setOpen(true)}
          animate={
            prefersReducedMotion
              ? { opacity: isOpen ? 0 : 1 }
              : {
                  rotateY: isOpen ? -104 : hovered ? -4 : 0,
                  opacity: isOpen ? 0 : 1,
                }
          }
          transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.9 }}
          style={{
            transformOrigin: 'left center',
            pointerEvents: isOpen ? 'none' : 'auto',
          }}
          className="group absolute inset-0 z-20 cursor-pointer overflow-visible rounded-l-[4px] rounded-r-[9px] text-left outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 [-webkit-tap-highlight-color:transparent]"
        >
          {/* Frosted Glass Cover Body */}
          <div
            className="relative h-full w-full overflow-hidden rounded-l-[4px] rounded-r-[9px] border border-white/25"
            style={{
              background:
                'linear-gradient(148deg, rgba(130, 198, 206, 0.72) 0%, rgba(44, 108, 118, 0.56) 24%, rgba(8, 36, 42, 0.82) 55%, rgba(5, 29, 34, 0.88) 78%, rgba(124, 202, 210, 0.78) 100%)',
              backdropFilter: 'blur(9px)',
              WebkitBackdropFilter: 'blur(9px)',
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,0.45), inset -1px 0 0 rgba(255,255,255,0.28), inset 0 -2px 10px rgba(154,230,238,0.28), 0 22px 44px -14px rgba(0,0,0,0.6)',
            }}
          >
            {/* Internal dark sheet silhouette softly diffused beneath frosted cover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[9%] right-[7%] bottom-[13%] left-[19%] rounded-[4px]"
              style={{
                background:
                  'radial-gradient(ellipse at 52% 48%, rgba(2, 12, 15, 0.78) 0%, rgba(4, 22, 27, 0.55) 75%, transparent 100%)',
                filter: 'blur(8px)',
              }}
            />

            {/* Diagonal glassy light glare across the cover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(132deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 28%, transparent 46%, rgba(165, 232, 240, 0.08) 76%, rgba(190, 244, 250, 0.24) 100%)',
              }}
            />

            {/* Left Ribbed Translucent Spine Ridges (1:1 plastic creases) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[14.5%] border-r border-black/25"
              style={{
                background:
                  'linear-gradient(90deg, rgba(220,245,248,0.72) 0%, rgba(114,174,182,0.52) 18%, rgba(21,66,73,0.42) 34%, rgba(188,232,237,0.65) 54%, rgba(20,58,64,0.48) 74%, rgba(162,218,225,0.5) 90%, rgba(12,42,48,0.45) 100%)',
              }}
            >
              <div className="absolute inset-y-0 left-[38%] w-px bg-white/30" />
              <div className="absolute inset-y-0 left-[72%] w-px bg-black/25" />
            </div>

            {/* Cover Editorial Typography (upper-left) */}
            <div className="relative z-10 flex h-full flex-col justify-between py-[10.5%] pl-[23%] pr-[8.5%]">
              <div className="mt-[27%]">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/95 sm:text-[12px]">
                  {title}
                </h3>
                <p className="mt-1.5 text-[7px] font-medium uppercase leading-[1.45] tracking-[0.16em] text-white/75 sm:text-[7.5px]">
                  {subtitle}
                </p>
                <p className="mt-0.5 text-[7px] font-medium uppercase leading-[1.45] tracking-[0.16em] text-white/75 sm:text-[7.5px]">
                  {locationLine}
                </p>
              </div>

              {/* Cover Bottom Row: Tagline + Chrome Out of Order Wordmark */}
              <div className="flex items-end justify-between gap-2 pb-0.5">
                <span className="pb-1 text-[6px] font-medium uppercase tracking-[0.14em] text-white/70 sm:text-[6.5px]">
                  {tagline}
                </span>
                <OutOfOrderWordmark uid={uid} />
              </div>
            </div>
          </div>

          {/* Top-Left Silver Wire Paperclip Hooked Over Top Edge */}
          <div className="pointer-events-none absolute -top-[10px] left-[19.5%] z-30">
            <SilverPaperclip uid={uid} />
          </div>

          {/* Right-Edge Metallic Black & Chrome Binder Clip */}
          <div className="pointer-events-none absolute top-[43%] -right-[14px] z-30">
            <BinderClip uid={uid} />
          </div>
        </motion.button>
      </div>
    </div>
  );
};

export default LookbookFolder;
