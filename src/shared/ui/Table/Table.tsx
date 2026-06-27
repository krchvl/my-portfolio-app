import { type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';

export const Table = forwardRef<HTMLTableElement, ComponentPropsWithRef<'table'>>(
  ({ className, ...props }, ref) => (
    <div className="relative w-full overflow-x-auto">
      <table
        ref={ref}
        className={cn('text-foreground w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  ),
);

export const TableHeader = forwardRef<HTMLTableSectionElement, ComponentPropsWithRef<'thead'>>(
  ({ className, ...props }, ref) => (
    <thead ref={ref} className={cn('border-border border-b', className)} {...props} />
  ),
);

export const TableBody = forwardRef<HTMLTableSectionElement, ComponentPropsWithRef<'tbody'>>(
  ({ className, ...props }, ref) => (
    <tbody ref={ref} className={cn('[&_tr:last-child]:border-0', className)} {...props} />
  ),
);

export const TableHead = forwardRef<HTMLTableCellElement, ComponentPropsWithRef<'th'>>(
  ({ className, ...props }, ref) => (
    <th
      ref={ref}
      className={cn(
        'text-foreground-secondary h-12 px-4 text-center align-middle font-medium tracking-tight',
        className,
      )}
      {...props}
    />
  ),
);

export const TableRow = forwardRef<HTMLTableRowElement, ComponentPropsWithRef<'tr'>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        'border-border hover:bg-muted/20 data-[state=selected]:bg-muted border-b transition-colors',
        className,
      )}
      {...props}
    />
  ),
);

export const TableCell = forwardRef<HTMLTableCellElement, ComponentPropsWithRef<'td'>>(
  ({ className, ...props }, ref) => (
    <td ref={ref} className={cn('p-4 text-center align-middle', className)} {...props} />
  ),
);
