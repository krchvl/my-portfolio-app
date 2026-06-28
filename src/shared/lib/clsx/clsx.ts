import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const customTwMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        'text-display-numeric',
        'text-h1',
        'text-h2',
        'text-h3',
        'text-body',
        'text-data',
        'text-muted',
        'text-caption',
      ],
      'bg-color': ['bg-status-success-muted', 'bg-status-danger-muted'],
    },
  },
});

export default function cn(...inputs: ClassValue[]) {
  return customTwMerge(clsx(inputs));
}
