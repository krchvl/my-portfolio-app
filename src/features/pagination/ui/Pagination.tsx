import { Button } from '@/shared/ui/controls';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import cn from '@/shared/lib/clsx';

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  perPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalCount,
  perPage,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalCount / perPage);

  if (totalPages <= 1) return null;

  const getPages = () => {
    const pages: (number | string)[] = [];
    const siblingCount = 1;

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      const leftItemCount = 3 + siblingCount;
      for (let i = 1; i <= leftItemCount; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    } else if (shouldShowLeftDots && !shouldShowRightDots) {
      const rightItemCount = 3 + siblingCount;
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - rightItemCount + 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else if (shouldShowLeftDots && shouldShowRightDots) {
      pages.push(1);
      pages.push('...');
      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    } else {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  return (
    <div className="flex items-center justify-center gap-x-2 py-4">
      <Button
        variant="secondary"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="hover:bg-surface-secondary size-10 border-none bg-transparent p-0"
      >
        <ChevronLeft className="text-foreground-secondary size-5" />
      </Button>

      <div className="flex items-center gap-x-1.5">
        {getPages().map((page, index) => {
          if (page === '...') {
            return (
              <span
                key={`ellipsis-${index}`}
                className="text-foreground-secondary text-body flex size-10 items-center justify-center font-medium select-none"
              >
                ...
              </span>
            );
          }

          const isCurrent = page === currentPage;

          return (
            <Button
              key={page}
              onClick={() => onPageChange(Number(page))}
              className={cn(
                'text-body size-10 rounded-xl border-none p-0 font-medium transition-colors',
                isCurrent
                  ? 'bg-primary text-surface hover:bg-primary/90'
                  : 'text-foreground-secondary hover:bg-surface-secondary bg-transparent',
              )}
            >
              {page}
            </Button>
          );
        })}
      </div>

      <Button
        variant="secondary"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="hover:bg-surface-secondary size-10 border-none bg-transparent p-0"
      >
        <ChevronRight className="text-foreground-secondary size-5" />
      </Button>
    </div>
  );
}
