import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3">
            <motion.div
              animate={{ y: hovered ? -2 : 0 }}
              className="w-full max-w-[250px] rounded-lg border border-border bg-surface overflow-hidden pointer-events-none scale-100 sm:scale-100 shadow-xs"
            >
              <div className="p-2.5 flex items-center justify-between text-[11px] font-medium text-text-primary border-b border-border">
                <span>How to use CLI?</span>
                <span className="text-text-subtle text-[9px]">▲</span>
              </div>
              <div className="p-2 text-[10px] text-text-secondary bg-surface-raised">
                Run npx shadcn@latest add ...
              </div>
            </motion.div>
          </div>
        );
}
