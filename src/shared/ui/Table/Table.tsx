import { type ComponentPropsWithRef, forwardRef } from 'react';
import cn from '@/shared/lib/clsx';

export const Table = forwardRef<HTMLTableElement, ComponentPropsWithRef<'table'>>(
  ({ className, ...props }, ref) => (
    <div className="relative w-full scrollbar-thin overflow-x-auto">
      <table ref={ref} className={cn('text-body w-full caption-bottom', className)} {...props} />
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
        'text-h3 h-12 px-4 text-center align-middle font-semibold tracking-tight normal-case',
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
        'border-border hover:bg-surface-secondary data-[state=selected]:bg-surface-secondary border-b transition-colors',
        className,
      )}
      {...props}
    />
  ),
);

export const TableCell = forwardRef<HTMLTableCellElement, ComponentPropsWithRef<'td'>>(
  ({ className, ...props }, ref) => (
    <td ref={ref} className={cn('text-data p-4 text-center align-middle', className)} {...props} />
  ),
);
