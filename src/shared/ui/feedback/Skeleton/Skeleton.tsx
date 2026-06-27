import type { ComponentPropsWithRef } from 'react';
import cn from '@/shared/lib/clsx';

export type SkeletonProps = ComponentPropsWithRef<'div'>;

export const Skeleton = ({ className, ...props }: SkeletonProps) => {
  return (
    <div
      className={cn('bg-skeleton-highlight h-4 w-full animate-pulse rounded-md', className)}
      {...props}
    />
  );
};
