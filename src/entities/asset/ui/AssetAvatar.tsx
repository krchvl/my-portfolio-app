import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { Avatar, type AvatarProps } from '@/shared/ui/data-display';
import type { AssetCategory } from '../model/types';
import cn from '@/shared/lib/clsx';

export interface AssetAvatarProps extends Omit<AvatarProps, 'fallback'> {
  category: AssetCategory;
  name: string;
  fit?: AvatarProps['fit'];
  invertOnDark?: boolean;
}

const categoryBgClasses = {
  shares: 'bg-emerald-500',
  etf: 'bg-sky-500',
  bonds: 'bg-amber-500',
  currency: 'bg-purple-500',
};

const avatarTextVariants = cva('text-white font-semibold uppercase', {
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-base',
      lg: 'text-h1',
    },
  },
  defaultVariants: {
    size: 'sm',
  },
});

export const AssetAvatar = forwardRef<HTMLDivElement, AssetAvatarProps>(
  (
    {
      className,
      category,
      name,
      size = 'sm',
      fit = 'contain',
      shape = 'circle',
      invertOnDark = false,
      ...props
    },
    ref,
  ) => {
    const fallbackChar = name.substring(0, 1);

    return (
      <Avatar
        ref={ref}
        size={size}
        shape={shape}
        fit={fit}
        fallback={fallbackChar}
        invertOnDark={invertOnDark}
        className={cn(categoryBgClasses[category], avatarTextVariants({ size }), className)}
        {...props}
      />
    );
  },
);
