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

export const DialogTrigger = ({ children, ...props }: { children: ReactNode }) => {
  const { setIsOpen } = useDialog();
  return (
    <span onClick={() => setIsOpen(true)} {...props}>
      {children}
    </span>
  );
};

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

export const DialogContent = forwardRef<HTMLDivElement, ComponentPropsWithRef<'div'>>(
  ({ className, children, ...props }, ref) => {
    const { isOpen, setIsOpen } = useDialog();
    if (!isOpen) return null;

    return (
      <>
        <DialogOverlay />
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            className={cn(
              'bg-surface border-border text-body rounded-ui relative w-full max-w-lg border p-6 shadow-xl transition-all',
              'animate-in fade-in zoom-in-95 duration-200',
              className,
            )}
            {...props}
          >
            {children}
          </div>
        </div>
      </>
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
