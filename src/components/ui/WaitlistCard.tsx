'use client';

import React, { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  WaitlistCard — early-access badge pass waitlist form with lanyard strap,  */
/*  punched slot cutout, validation, async submission, and full light + dark  */
/*  theme support.                                                            */
/*                                                                            */
/*  One file · deps: react 19, framer-motion, lucide-react, tailwindcss.      */
/* -------------------------------------------------------------------------- */

export interface WaitlistFormValues {
  fullName: string;
  email: string;
  acceptedTerms: boolean;
}

export interface WaitlistCardProps {
  /** Card heading. Default: `"Join the waitlist"`. */
  title?: string;
  /** Subtitle paragraph below the heading. */
  description?: string;
  /** Placeholder text for the full name input. Default: `"Alex Morgan"`. */
  namePlaceholder?: string;
  /** Placeholder text for the email input. Default: `"alex@company.com"`. */
  emailPlaceholder?: string;
  /** Terms agreement checkbox copy. */
  termsLabel?: string;
  /** Submit CTA button label. Default: `"Join Waitlist"`. */
  submitLabel?: string;
  /** Contact inquiry email shown in the footer. Default: `"hello@easyui.site"`. */
  contactEmail?: string;
  /** Accent hex color shared by the lanyard strap, checkbox, and CTA. Default: `"#2C24FF"`. */
  accentColor?: string;
  /** Show or hide the top lanyard strap and cutout slot. Default: `true`. */
  showLanyard?: boolean;
  /** Optional handler called with validated form values; supports async promises. */
  onSubmit?: (values: WaitlistFormValues) => void | Promise<void>;
  /** Surface theme: `"auto"` (follows Tailwind `.dark`), `"light"`, or `"dark"`. Default: `"auto"`. */
  theme?: 'auto' | 'light' | 'dark';
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const WaitlistCard: React.FC<WaitlistCardProps> = ({
  title = 'Join the waitlist',
  description = 'Streamline your workflow, automate repetitive tasks, and unlock early access. Join the waitlist to reserve your spot.',
  namePlaceholder = 'Alex Morgan',
  emailPlaceholder = 'alex@company.com',
  termsLabel = 'Confirm that I read and agreed to the terms and conditions',
  submitLabel = 'Join Waitlist',
  contactEmail = 'hello@easyui.site',
  accentColor = '#2C24FF',
  showLanyard = true,
  onSubmit,
  theme = 'auto',
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<WaitlistFormValues | null>(null);
  const [hovered, setHovered] = useState(false);

  const isLightForced = theme === 'light';
  const isDarkForced = theme === 'dark';

  const cardSurfaceClasses = isLightForced
    ? 'bg-white text-neutral-900 border-neutral-200/90 shadow-[0_14px_36px_-18px_rgba(0,0,0,0.14)]'
    : isDarkForced
      ? 'bg-[#161618] text-neutral-100 border-white/[0.08] shadow-[0_22px_48px_-18px_rgba(0,0,0,0.72)]'
      : 'bg-white text-neutral-900 border-neutral-200/90 shadow-[0_14px_36px_-18px_rgba(0,0,0,0.14)] dark:bg-[#161618] dark:text-neutral-100 dark:border-white/[0.08] dark:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.72)]';

  const slotHoleClasses = isLightForced
    ? 'bg-neutral-100 border-neutral-200 shadow-inner'
    : isDarkForced
      ? 'bg-[#09090B] border-white/[0.08] shadow-inner'
      : 'bg-neutral-100 border-neutral-200 shadow-inner dark:bg-[#09090B] dark:border-white/[0.08]';

  const headingClasses = isLightForced
    ? 'text-neutral-950'
    : isDarkForced
      ? 'text-white'
      : 'text-neutral-950 dark:text-white';

  const labelClasses = isLightForced
    ? 'text-neutral-800'
    : isDarkForced
      ? 'text-neutral-200'
      : 'text-neutral-800 dark:text-neutral-200';

  const mutedClasses = isLightForced
    ? 'text-neutral-500'
    : isDarkForced
      ? 'text-neutral-400'
      : 'text-neutral-500 dark:text-neutral-400';

  const footerMutedClasses = isLightForced
    ? 'text-neutral-400'
    : isDarkForced
      ? 'text-neutral-500'
      : 'text-neutral-400 dark:text-neutral-500';

  const inputClasses = isLightForced
    ? 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-neutral-400'
    : isDarkForced
      ? 'bg-[#222225] border-white/[0.07] text-neutral-100 placeholder:text-neutral-500 focus:bg-[#27272B] focus:border-white/[0.18]'
      : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-neutral-400 dark:bg-[#222225] dark:border-white/[0.07] dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-[#27272B] dark:focus:border-white/[0.18]';

  const uncheckedBoxClasses = isLightForced
    ? 'bg-neutral-100 border-neutral-300'
    : isDarkForced
      ? 'bg-[#222226] border-white/[0.14]'
      : 'bg-neutral-100 border-neutral-300 dark:bg-[#222226] dark:border-white/[0.14]';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please confirm that you agree to the terms and conditions.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const payload = { fullName: cleanName, email: cleanEmail, acceptedTerms };
      await onSubmit?.(payload);
      setSubmitted(payload);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cx(
        'relative mx-auto w-full max-w-[380px] font-sans select-none',
        showLanyard && 'pt-12',
        className,
      )}
    >
      {/* Back Lanyard Strap (receding behind card top edge) */}
      {showLanyard && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 flex justify-center overflow-visible"
        >
          <svg viewBox="0 0 160 64" className="h-[64px] w-[160px] overflow-visible">
            <defs>
              <linearGradient id={`${uid}-strap-back`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.62" />
                <stop offset="55%" stopColor="#000000" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.48" />
              </linearGradient>
            </defs>
            <path d="M 80 -6 L 116 -6 L 101 58 L 69 58 Z" fill={accentColor} />
            <path d="M 80 -6 L 116 -6 L 101 58 L 69 58 Z" fill={`url(#${uid}-strap-back)`} />
          </svg>
        </div>
      )}

      {/* Front Lanyard Ribbon (cleanly threaded over top border into the pill slot) */}
      {showLanyard && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center overflow-visible"
        >
          <motion.svg
            viewBox="0 0 160 76"
            className="h-[76px] w-[160px] overflow-visible"
            animate={prefersReducedMotion ? undefined : { rotate: hovered ? 0.6 : 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            style={{
              transformOrigin: '80px 72px',
              filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.3))',
            }}
          >
            <defs>
              <linearGradient id={`${uid}-ribbon-vert`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.58" />
                <stop offset="45%" stopColor="#000000" stopOpacity="0.16" />
                <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
              </linearGradient>
              <linearGradient id={`${uid}-ribbon-cyl`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.08" />
                <stop offset="72%" stopColor="#000000" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
              </linearGradient>
              <pattern
                id={`${uid}-weave`}
                width="4"
                height="3"
                patternUnits="userSpaceOnUse"
              >
                <rect width="4" height="1" fill="#FFFFFF" fillOpacity="0.08" />
              </pattern>
            </defs>

            <path
              d="M 46 -6 L 84 -6 L 99 71 C 99 72.8, 61 72.8, 61 71 Z"
              fill={accentColor}
            />
            <path
              d="M 46 -6 L 84 -6 L 99 71 C 99 72.8, 61 72.8, 61 71 Z"
              fill={`url(#${uid}-ribbon-cyl)`}
            />
            <path
              d="M 46 -6 L 84 -6 L 99 71 C 99 72.8, 61 72.8, 61 71 Z"
              fill={`url(#${uid}-weave)`}
            />
            <path
              d="M 46 -6 L 84 -6 L 99 71 C 99 72.8, 61 72.8, 61 71 Z"
              fill={`url(#${uid}-ribbon-vert)`}
            />
          </motion.svg>
        </div>
      )}

      {/* Badge Pass Card */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: hovered && showLanyard ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className={cx(
          'relative z-10 rounded-[18px] border px-5 pb-6 transition-colors duration-200 sm:px-6 sm:pb-7',
          showLanyard ? 'pt-[18px]' : 'pt-6',
          cardSurfaceClasses,
        )}
      >
        {/* Lanyard Cutout Slot */}
        {showLanyard && (
          <div className="mb-6 flex justify-center">
            <div
              aria-hidden="true"
              className={cx('h-[12px] w-[62px] rounded-full border', slotHoleClasses)}
            />
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {submitted ? (
            <motion.div
              key="confirmed"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="py-4 text-center"
            >
              <div
                className="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm"
                style={{ backgroundColor: accentColor }}
              >
                <Check className="h-5 w-5" />
              </div>

              <h3 className={cx('mt-4 text-[21px] font-semibold tracking-tight', headingClasses)}>
                You&apos;re on the list
              </h3>
              <p className={cx('mt-1.5 text-[13px] leading-relaxed', mutedClasses)}>
                Early access confirmation sent to{' '}
                <span className={cx('font-medium', labelClasses)}>{submitted.email}</span>.
              </p>

              <div
                className={cx(
                  'mt-5 rounded-xl border px-4 py-3 text-left text-xs',
                  isLightForced
                    ? 'border-neutral-200 bg-neutral-50 text-neutral-700'
                    : isDarkForced
                      ? 'border-white/[0.08] bg-white/[0.03] text-neutral-300'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-neutral-300',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={mutedClasses}>Pass Holder</span>
                  <span className={cx('font-medium', headingClasses)}>{submitted.fullName}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className={mutedClasses}>Access Tier</span>
                  <span className="font-medium" style={{ color: accentColor }}>
                    Priority Wave
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setFullName('');
                  setEmail('');
                  setAcceptedTerms(false);
                }}
                className={cx(
                  'mt-5 cursor-pointer text-xs font-medium underline underline-offset-4 transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 rounded px-1 py-0.5',
                  mutedClasses,
                )}
              >
                Register another email
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleSubmit}
              noValidate
            >
              <h2 className={cx('text-[23px] font-semibold leading-tight tracking-tight', headingClasses)}>
                {title}
              </h2>
              <p className={cx('mt-2 text-[12.5px] leading-relaxed', mutedClasses)}>
                {description}
              </p>

              {/* Full Name */}
              <div className="mt-5">
                <label
                  htmlFor={`${uid}-name`}
                  className={cx('block text-[12.5px] font-medium tracking-[-0.01em]', labelClasses)}
                >
                  Full Name
                </label>
                <input
                  id={`${uid}-name`}
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={namePlaceholder}
                  className={cx(
                    'mt-1.5 h-[42px] w-full rounded-[10px] border px-3.5 text-[13.5px] select-text transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:focus-visible:ring-white/30',
                    inputClasses,
                  )}
                />
              </div>

              {/* Email Address */}
              <div className="mt-4">
                <label
                  htmlFor={`${uid}-email`}
                  className={cx('block text-[12.5px] font-medium tracking-[-0.01em]', labelClasses)}
                >
                  Email Address
                </label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={emailPlaceholder}
                  className={cx(
                    'mt-1.5 h-[42px] w-full rounded-[10px] border px-3.5 text-[13.5px] select-text transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:focus-visible:ring-white/30',
                    inputClasses,
                  )}
                />
              </div>

              {/* Terms Checkbox */}
              <div className="mt-4 flex items-start gap-2.5">
                <button
                  id={`${uid}-terms`}
                  type="button"
                  role="checkbox"
                  aria-checked={acceptedTerms}
                  onClick={() => {
                    setAcceptedTerms((prev) => !prev);
                    if (error) setError(null);
                  }}
                  className={cx(
                    'mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border transition-colors outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-white/40',
                    acceptedTerms ? 'border-transparent text-white' : uncheckedBoxClasses,
                  )}
                  style={acceptedTerms ? { backgroundColor: accentColor } : undefined}
                >
                  {acceptedTerms && <Check className="h-3 w-3 stroke-[2.5]" />}
                </button>
                <label
                  htmlFor={`${uid}-terms`}
                  className={cx('cursor-pointer text-[12px] leading-snug', mutedClasses)}
                >
                  {termsLabel}
                </label>
              </div>

              {/* Inline Validation Message */}
              {error && (
                <p
                  role="alert"
                  className="mt-3 text-[12px] font-medium text-rose-600 dark:text-rose-400"
                >
                  {error}
                </p>
              )}

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={submitting}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="mt-4 inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] px-4 text-[13.5px] font-medium text-white shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-65 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/80 dark:focus-visible:ring-white/60"
                style={{ backgroundColor: accentColor }}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Joining...</span>
                  </>
                ) : (
                  <span>{submitLabel}</span>
                )}
              </motion.button>

              {/* Contact Footer */}
              {contactEmail && (
                <p className={cx('mt-6 text-center text-[11.5px]', footerMutedClasses)}>
                  For inquiries, contact us at{' '}
                  <a
                    href={`mailto:${contactEmail}`}
                    className={cx(
                      'underline underline-offset-2 transition-colors hover:text-neutral-800 dark:hover:text-neutral-200 rounded outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70',
                      mutedClasses,
                    )}
                  >
                    {contactEmail}
                  </a>
                </p>
              )}
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default WaitlistCard;
