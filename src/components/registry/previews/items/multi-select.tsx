import { motion } from 'framer-motion';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

const OPTIONS = ['React', 'Figma', 'Node.js'];
const SPRING = { type: 'spring', stiffness: 520, damping: 40 } as const;

function Chip({ label }: { label: string }) {
  return (
    <span className="flex h-5 items-center gap-1 rounded-[5px] bg-[var(--surface-raised)] px-1.5 text-[10px] text-[var(--text-primary)]">
      {label}
      <X className="h-2.5 w-2.5 text-[var(--text-muted)]" />
    </span>
  );
}

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 flex flex-col items-center justify-center p-4 pointer-events-none">
      {/* field */}
      <div className="flex h-8 w-52 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5">
        <Chip label="React" />
        <Chip label="Figma" />
        <motion.span
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
          transition={{ ...SPRING, delay: isHovered ? 0.2 : 0 }}
        >
          <Chip label="Node.js" />
        </motion.span>
        <ChevronsUpDown className="ml-auto h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
      </div>

      {/* listbox */}
      <div className="mt-1.5 w-52 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1 shadow-[var(--shadow-elevated)]">
        {OPTIONS.map((label, i) => {
          const picked = i < 2 || isHovered;
          return (
            <div
              key={label}
              className="relative flex h-6 items-center rounded-md px-1.5 text-[10px] text-[var(--text-secondary)]"
            >
              {i === 2 && (
                <motion.span
                  aria-hidden
                  initial={false}
                  animate={{ opacity: isHovered ? 1 : 0 }}
                  className="absolute inset-0 rounded-md bg-[var(--surface-raised)]"
                />
              )}
              <span className="relative flex-1 truncate">{label}</span>
              <motion.span
                initial={false}
                animate={{ opacity: picked ? 1 : 0, scale: picked ? 1 : 0.4 }}
                transition={{ ...SPRING, delay: i === 2 && isHovered ? 0.2 : 0 }}
                className="relative"
              >
                <Check className="h-3 w-3 text-[var(--text-primary)]" />
              </motion.span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
