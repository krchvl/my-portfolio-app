import { type ReactNode, useId } from 'react';

export interface PageSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function PageSection({ title, description, children }: PageSectionProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mx-auto flex w-full flex-col gap-3 p-4 md:p-6">
      <div className="flex flex-col gap-1">
        <h1 id={titleId} className="text-foreground text-2xl font-bold tracking-tight md:text-3xl">
          {title}
        </h1>
        {description && <p className="text-foreground-muted text-sm">{description}</p>}
      </div>

      {children}
    </section>
  );
}
