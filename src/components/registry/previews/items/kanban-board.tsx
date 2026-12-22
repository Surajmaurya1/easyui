import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const SPRING = { type: 'spring', stiffness: 380, damping: 32 } as const;
const COLUMNS = [
  { dot: '#a3a3a3', label: 'To do' },
  { dot: '#f59e0b', label: 'Doing' },
  { dot: '#22c55e', label: 'Done' },
];
const STEP_X = 80; // column width + gap
const CARD = 'absolute h-8 w-16 rounded-md border border-[var(--border)] bg-[var(--bg)] px-1.5 pt-1.5';

function Lines() {
  return (
    <>
      <span className="block h-1 w-10 rounded-full bg-[var(--text-secondary)] opacity-70" />
      <span className="mt-1.5 block h-1 w-6 rounded-full bg-[var(--text-muted)] opacity-50" />
    </>
  );
}

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="flex h-52 items-center justify-center p-4 pointer-events-none">
      <div className="relative flex gap-2">
        {COLUMNS.map(({ dot, label }) => (
          <div key={label} className="h-36 w-[72px] rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-2 pt-2">
            <span className="flex items-center gap-1 text-[9px] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} />
              {label}
            </span>
          </div>
        ))}

        <motion.div initial={false} animate={{ y: isHovered ? -36 : 0 }} transition={SPRING} className={CARD} style={{ left: 4, top: 60 }}>
          <Lines />
        </motion.div>
        <motion.div initial={false} animate={{ y: isHovered ? 36 : 0 }} transition={SPRING} className={CARD} style={{ left: 4 + STEP_X, top: 24 }}>
          <Lines />
        </motion.div>
        <div className={CARD} style={{ left: 4 + STEP_X * 2, top: 24 }}>
          <Lines />
        </div>
        {/* the card that gets picked up */}
        <motion.div
          initial={false}
          animate={{ x: isHovered ? STEP_X : 0, rotate: isHovered ? [0, 7, 0] : [0, -7, 0] }}
          transition={{ x: SPRING, rotate: { duration: 0.45 } }}
          className={`${CARD} shadow-[var(--shadow-elevated)]`}
          style={{ left: 4, top: 24 }}
        >
          <Lines />
        </motion.div>
      </div>
    </div>
  );
}
