import { type ComponentPropsWithRef, forwardRef, useState, useEffect } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '@/shared/lib/clsx';

const avatarVariants = cva(
  'bg-muted text-foreground-secondary relative flex shrink-0 select-none items-center justify-center overflow-hidden font-semibold border border-border transition-colors',
  {
    variants: {
      size: {
        sm: 'size-8 text-xs',
        md: 'size-10 text-sm',
        lg: 'size-16 text-xl',
      },
      shape: {
        circle: 'rounded-full',
        square: 'rounded-xl',
      },
    },
    defaultVariants: {
      size: 'md',
      shape: 'circle',
    },
  },
);

export interface AvatarProps
  extends ComponentPropsWithRef<'div'>, VariantProps<typeof avatarVariants> {
  src?: string;
  alt?: string;
  fallback: string;
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, fallback, size, shape, ...props }, ref) => {
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
      setHasError(false);
    }, [src]);

    const showFallback = !src || hasError;

    return (
      <div ref={ref} className={cn(avatarVariants({ size, shape }), className)} {...props}>
        {showFallback ? (
          <span className="uppercase">{fallback}</span>
        ) : (
          <img
            src={src}
            alt={alt}
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>
    );
  },
);
