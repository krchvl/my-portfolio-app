import {
  type ComponentPropsWithRef,
  forwardRef,
  useRef,
  type KeyboardEvent,
  useState,
  useLayoutEffect,
} from 'react';
import cn from '@/shared/lib/clsx';
import { useTabs } from './TabsContext';

export interface TabsListProps extends ComponentPropsWithRef<'div'> {
  label: string;
}

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, label, onKeyDown, children, ...props }, ref) => {
    const listRef = useRef<HTMLDivElement | null>(null);
    const context = useTabs();

    const [caretStyle, setCaretStyle] = useState({ left: 0, width: 0, opacity: 0 });

    useLayoutEffect(() => {
      const container = listRef.current;
      if (!container) return;

      const activeTab = container.querySelector(
        'button[role="tab"][aria-selected="true"]',
      ) as HTMLButtonElement | null;

      if (activeTab) {
        setCaretStyle({
          left: activeTab.offsetLeft,
          width: activeTab.offsetWidth,
          opacity: 1,
        });
      }
    }, [context.value]);

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (onKeyDown) onKeyDown(e);

      const container = listRef.current;
      if (!container) return;

      const { code, metaKey } = e;

      const validCodes = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!validCodes.includes(code)) return;

      const triggers = Array.from(
        container.querySelectorAll('button[role="tab"]'),
      ) as HTMLButtonElement[];

      const activeIndex = triggers.findIndex((t) => t.getAttribute('aria-selected') === 'true');
      if (activeIndex === -1) return;

      const lastIndex = triggers.length - 1;
      let nextIndex = activeIndex;

      if (code === 'ArrowRight' && metaKey) {
        nextIndex = lastIndex;
      } else if (code === 'ArrowLeft' && metaKey) {
        nextIndex = 0;
      } else if (code === 'ArrowRight') {
        nextIndex = activeIndex + 1 > lastIndex ? 0 : activeIndex + 1;
      } else if (code === 'ArrowLeft') {
        nextIndex = activeIndex - 1 < 0 ? lastIndex : activeIndex - 1;
      } else if (code === 'Home') {
        nextIndex = 0;
      } else if (code === 'End') {
        nextIndex = lastIndex;
      }

      e.preventDefault();

      if (nextIndex !== activeIndex) {
        const nextTrigger = triggers[nextIndex];
        nextTrigger.focus();
        nextTrigger.click();
      }
    };

    return (
      <div
        ref={(node) => {
          listRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
        }}
        role="tablist"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className={cn(
          'bg-surface border-border rounded-ui relative isolate inline-flex snap-x scrollbar-none items-center justify-start overflow-x-auto border p-1 whitespace-nowrap',
          className,
        )}
        {...props}
      >
        <div
          className="bg-primary rounded-ui-sm absolute top-1 bottom-1 left-0 z-0 shadow-sm transition-all duration-250 ease-out will-change-transform"
          style={{
            transform: `translate3d(${caretStyle.left}px, 0, 0)`,
            width: `${caretStyle.width}px`,
            opacity: caretStyle.opacity,
          }}
        />
        {children}
      </div>
    );
  },
);
