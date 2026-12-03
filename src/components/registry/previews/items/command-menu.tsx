import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div
              animate={{ y: hovered ? -2 : 0, borderColor: hovered ? '#4A4A4A' : '#1F1F1F' }}
              className="px-3.5 py-2 rounded-lg bg-surface border border-border text-xs font-mono text-text-secondary flex items-center gap-2 transition-colors shadow-xs"
            >
              <span className="text-white font-semibold bg-surface-raised px-1.5 py-0.5 rounded border border-border">⌘K</span>
              <span>Global Command Palette</span>
            </motion.div>
          </div>
        );
}
