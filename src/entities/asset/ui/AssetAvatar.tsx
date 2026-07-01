import { forwardRef } from 'react';
import { Avatar, type AvatarProps } from '@/shared/ui/data-display';
import type { AssetCategory } from '../model/types';
import cn from '@/shared/lib/clsx';

export interface AssetAvatarProps extends Omit<AvatarProps, 'fallback'> {
  category: AssetCategory;
  name: string;
}

const categoryBgClasses = {
  shares: 'bg-emerald-500',
  etf: 'bg-sky-500',
  bonds: 'bg-amber-500',
  currency: 'bg-purple-500',
};

export const AssetAvatar = forwardRef<HTMLDivElement, AssetAvatarProps>(
  ({ className, category, name, size = 'sm', shape = 'circle', ...props }, ref) => {
    const fallbackChar = name.substring(0, 1);

    return (
      <Avatar
        ref={ref}
        size={size}
        shape={shape}
        fallback={fallbackChar}
        className={cn('text-surface text-sm capitalize', categoryBgClasses[category], className)}
        {...props}
      />
    );
  },
);
