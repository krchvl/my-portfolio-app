import cn from '@/shared/lib/clsx';
import { DialogContext, useDialog } from './DialogContext';
import { forwardRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react';

export interface DialogProps {
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const Dialog = ({ children, open, onOpenChange }: DialogProps) => {
  const [localOpen, setLocalOpen] = useState(false);
  const isOpen = open ?? localOpen;
  const setIsOpen = onOpenChange ?? setLocalOpen;

  return <DialogContext.Provider value={{ isOpen, setIsOpen }}>{children}</DialogContext.Provider>;
};

export const DialogTrigger = forwardRef<HTMLDivElement, ComponentPropsWithRef<'div'>>(
  ({ className, children, ...props }, ref) => {
    const { setIsOpen } = useDialog();
    return (
      <span ref={ref} className={className} onClick={() => setIsOpen(true)} {...props}>
        {children}
      </span>
    );
  },
);

export const DialogOverlay = forwardRef<HTMLDivElement, ComponentPropsWithRef<'div'>>(
  ({ className, ...props }, ref) => {
    const { isOpen, setIsOpen } = useDialog();
    if (!isOpen) return null;

    return (
      <div
        ref={ref}
        onClick={() => setIsOpen(false)}
        className={cn(
          'animate-in fade-in fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity duration-200',
          className,
        )}
        {...props}
      />
    );
  },
);

interface DialogContentProps extends ComponentPropsWithRef<'div'> {
  variant?: 'default' | 'bottom-sheet';
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const { isOpen, setIsOpen } = useDialog();
    const isBottomSheet = variant === 'bottom-sheet';

    return (
      <div
        className={cn(
          'fixed inset-0 z-50 flex transition-all duration-300',
          isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible',
          isBottomSheet ? 'items-end justify-center' : 'items-center justify-center p-4',
        )}
      >
        <div
          onClick={() => setIsOpen(false)}
          className={cn(
            'fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 ease-in-out',
            isOpen ? 'opacity-100' : 'opacity-0',
          )}
        />

        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'bg-surface border-border text-body relative z-10 shadow-xl transition-all duration-300 ease-in-out will-change-transform',
            isBottomSheet
              ? cn(
                  'pb-safe mb-16 w-full rounded-t-2xl border-t',
                  isOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0',
                )
              : cn(
                  'rounded-ui w-full max-w-lg border p-6',
                  isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
                ),
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </div>
    );
  },
);

export const DialogHeader = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
  <div
    className={cn('mb-5 flex flex-col gap-1.5 text-center sm:text-left', className)}
    {...props}
  />
);

export const DialogFooter = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
  <div
    className={cn('mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
    {...props}
  />
);

export const DialogTitle = forwardRef<HTMLHeadingElement, ComponentPropsWithRef<'h2'>>(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn('text-h1 text-foreground font-semibold tracking-tight', className)}
      {...props}
    />
  ),
);

export const DialogDescription = forwardRef<HTMLParagraphElement, ComponentPropsWithRef<'p'>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn('text-muted text-sm', className)} {...props} />
  ),
);

export const DialogClose = ({ children }: { children: ReactNode }) => {
  const { setIsOpen } = useDialog();
  return <span onClick={() => setIsOpen(false)}>{children}</span>;
};
