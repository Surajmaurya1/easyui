import React from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { cn } from './utils';

interface AccessibleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  popupId?: string;
  children: React.ReactNode;
  className?: string;
  backdropClassName?: string;
  positionClassName?: string;
  closeOnOutsidePress?: boolean;
}

/** Shared modal behavior: focus management, Escape, scroll lock, and focus restore. */
export function AccessibleDialog({
  open,
  onOpenChange,
  label,
  popupId,
  children,
  className,
  backdropClassName,
  positionClassName = 'fixed inset-0 z-50 flex items-center justify-center p-4',
  closeOnOutsidePress = true,
}: AccessibleDialogProps) {
  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={onOpenChange}
      modal
      disablePointerDismissal={!closeOnOutsidePress}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={cn('fixed inset-0 bg-black/60 backdrop-blur-sm', backdropClassName)} />
        <div className={positionClassName}>
          <BaseDialog.Popup
            id={popupId}
            aria-label={label}
            className={cn('relative z-10 max-h-[calc(100dvh-2rem)] overflow-y-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)]', className)}
          >
            {children}
          </BaseDialog.Popup>
        </div>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
