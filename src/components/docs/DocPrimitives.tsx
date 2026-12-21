import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DocHeaderProps {
  eyebrow: string;
  title: string;
  description: React.ReactNode;
}

/** Shared editorial article header used across all documentation topic pages. */
export const DocHeader: React.FC<DocHeaderProps> = ({ eyebrow, title, description }) => (
  <header className="space-y-4 border-b border-border pb-8 sm:pb-10">
    <p className="text-[11px] font-mono text-text-subtle uppercase tracking-[0.16em]">
      {eyebrow}
    </p>
    <h1 className="text-[clamp(2rem,4.5vw,2.75rem)] font-semibold tracking-[-0.035em] text-text-primary leading-[1.06]">
      {title}
    </h1>
    <p className="text-[15px] sm:text-base text-text-secondary leading-[1.68] max-w-[60ch]">
      {description}
    </p>
  </header>
);

export interface DocSectionHeadingProps {
  id?: string;
  title: React.ReactNode;
  eyebrow?: string;
  className?: string;
}

/** Editorial section heading with scroll offset to clear the sticky top navbar. */
export const DocSectionHeading: React.FC<DocSectionHeadingProps> = ({
  id,
  title,
  eyebrow,
  className,
}) => (
  <div className={cn('space-y-1.5', className)}>
    {eyebrow && (
      <p className="text-[11px] font-mono text-text-subtle uppercase tracking-[0.16em]">
        {eyebrow}
      </p>
    )}
    <h2
      id={id}
      className="scroll-mt-28 text-[19px] sm:text-[21px] font-semibold text-text-primary tracking-[-0.025em] leading-[1.3]"
    >
      {title}
    </h2>
  </div>
);

/** Inline code token tuned for EasyUI light and dark documentation surfaces. */
export const DocInlineCode: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <code
    className={cn(
      'font-mono text-[12.5px] text-text-primary bg-[#F1F1F2] dark:bg-[#18181B] border border-border-subtle px-1.5 py-0.5 rounded-md',
      className
    )}
  >
    {children}
  </code>
);

/** Vertical editorial timeline container for ordered installation and contribution steps. */
export const DocStepList: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      'relative ps-7 sm:ps-9 space-y-12 before:absolute before:start-[5px] before:top-2 before:bottom-2 before:w-px before:bg-border',
      className
    )}
  >
    {children}
  </div>
);

export interface DocStepItemProps {
  id: string;
  stepLabel: string;
  title: React.ReactNode;
  children: React.ReactNode;
}

/** Single step anchored to the vertical editorial timeline rail. */
export const DocStepItem: React.FC<DocStepItemProps> = ({
  id,
  stepLabel,
  title,
  children,
}) => (
  <section id={id} aria-labelledby={`${id}-heading`} className="relative scroll-mt-28 space-y-3.5">
    <span
      aria-hidden="true"
      className="absolute -start-7 sm:-start-9 top-[3px] w-[11px] h-[11px] rounded-full border-2 border-text-primary bg-background"
    />
    <p className="font-mono text-[11px] tracking-[0.16em] text-text-subtle uppercase">
      {stepLabel}
    </p>
    <h2
      id={`${id}-heading`}
      className="text-[19px] sm:text-[21px] font-semibold text-text-primary tracking-[-0.025em] leading-[1.3]"
    >
      {title}
    </h2>
    {children}
  </section>
);

/** Two-column hairline verification checklist without nested card boxes. */
export const DocChecklist: React.FC<{ items: ReadonlyArray<string>; className?: string }> = ({
  items,
  className,
}) => (
  <ul
    className={cn(
      'grid grid-cols-1 sm:grid-cols-2 border-t border-border list-none p-0 m-0',
      className
    )}
  >
    {items.map((item, idx) => (
      <li
        key={idx}
        className="flex items-start gap-2.5 border-b border-border py-3.5 sm:odd:pe-6 sm:even:ps-6 text-[13.5px] leading-relaxed text-text-secondary"
      >
        <CheckCircle2
          className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);
