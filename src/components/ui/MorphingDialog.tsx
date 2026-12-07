'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { AccessibleDialog } from '../../lib/AccessibleDialog';

export interface MorphingDialogProps {
  id?: string;
  trigger: (open: () => void) => React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export const MorphingDialog: React.FC<MorphingDialogProps> = ({
  id = 'morph-dialog',
  trigger,
  title,
  subtitle,
  children,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerNode = trigger(() => setIsOpen(true));

  return (
    <>
      <div className="inline-block">
        {React.isValidElement(triggerNode)
          ? React.cloneElement(triggerNode as React.ReactElement<Record<string, unknown>>, {
              'aria-expanded': isOpen,
              'aria-controls': `${id}-dialog`,
              'aria-haspopup': 'dialog',
            })
          : triggerNode}
      </div>

      <AccessibleDialog open={isOpen} onOpenChange={setIsOpen} label={title} popupId={`${id}-dialog`} className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:p-8">
            {/* Expanded Morphing Surface */}
            <motion.div
              layoutId={id}
              transition={motionTransitions.springMorph}
              className={cn(
                'relative',
                className
              )}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <motion.h3
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="text-lg sm:text-xl font-semibold text-text-primary tracking-tight"
                  >
                    {title}
                  </motion.h3>
                  {subtitle && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="text-xs sm:text-sm text-text-secondary mt-1"
                    >
                      {subtitle}
                    </motion.p>
                  )}
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-text-subtle hover:text-text-primary hover:bg-surface-raised transition-colors focus-ring cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mt-4"
              >
                {children}
              </motion.div>
            </motion.div>
      </AccessibleDialog>
    </>
  );
};
