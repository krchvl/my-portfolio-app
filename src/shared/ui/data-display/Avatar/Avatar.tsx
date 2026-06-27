import { type ComponentPropsWithRef, forwardRef, useState, useEffect } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '@/shared/lib/clsx';

const avatarVariants = cva(
  'bg-surface-secondary relative flex shrink-0 select-none items-center justify-center overflow-hidden font-semibold border border-border transition-colors',
  {
    variants: {
      size: {
        sm: 'size-8 text-caption',
        md: 'size-10 text-body',
        lg: 'size-16 text-h1',
      },
      shape: {
        circle: 'rounded-full',
        square: 'rounded-ui',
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
          <span className="text-foreground-secondary uppercase">{fallback}</span>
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
