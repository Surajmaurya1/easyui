import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { MorphingDialog } from '../../../ui/MorphingDialog';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ component, isHovered = false }: ComponentPreviewProps) {
  const comp = component;
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div animate={{ scale: hovered ? 1.05 : 1 }}>
              <MorphingDialog
                id={`card-dialog-${comp.id}`}
                title="Shared Surface Transition"
                subtitle="Smooth layoutId expansion"
                trigger={(open) => (
                  <button
                    type="button"
                    onClick={open}
                    className={cn('px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer', hovered ? 'bg-surface border-border-hover text-white' : 'bg-surface-raised border-border text-text-primary')}
                  >
                    Trigger Modal
                  </button>
                )}
              >
                <p className="text-xs text-text-secondary">Morphing layout transition without harsh popping.</p>
              </MorphingDialog>
            </motion.div>
          </div>
        );
}
