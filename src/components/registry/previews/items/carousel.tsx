import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const SPRING = { type: 'spring', stiffness: 260, damping: 32 } as const;
const SLIDES = [
  { sky: 'from-sky-300 to-indigo-500', hill: '#1e1b4b' },
  { sky: 'from-amber-200 to-orange-500', hill: '#7c2d12' },
  { sky: 'from-teal-200 to-emerald-500', hill: '#064e3b' },
];

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const active = isHovered ? 1 : 0;
  return (
    <div className="flex h-52 flex-col items-center justify-center gap-3 p-4 pointer-events-none">
      <div className="w-56 overflow-hidden rounded-xl">
        <motion.div initial={false} animate={{ x: active * -168 }} transition={SPRING} className="flex gap-2">
          {SLIDES.map(({ sky, hill }) => (
            <div key={hill} className={`relative h-24 w-40 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b ${sky}`}>
              <svg aria-hidden viewBox="0 0 160 60" className="absolute inset-x-0 bottom-0 w-full">
                <path d="M0 40 30 15 60 38 95 5 130 36 160 22V60H0Z" fill={hill} />
              </svg>
            </div>
          ))}
        </motion.div>
      </div>
      <div className="flex gap-1.5">
        {SLIDES.map(({ hill }, i) => (
          <motion.span
            key={hill}
            initial={false}
            animate={{ width: i === active ? 20 : 6, opacity: i === active ? 1 : 0.35 }}
            transition={SPRING}
            className="h-1.5 rounded-full bg-[var(--text-primary)]"
          />
        ))}
      </div>
    </div>
  );
}
