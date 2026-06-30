import { type ReactNode, useId } from 'react';

export interface PageSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function PageSection({ title, description, children }: PageSectionProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="mx-auto flex w-full flex-col gap-7 p-8 md:gap-6 md:p-6"
    >
      <div className="flex flex-col gap-2">
        <h1 id={titleId} className="text-h1">
          {title}
        </h1>
        {description && (
          <p className="text-foreground-muted hidden text-sm md:block">{description}</p>
        )}
      </div>

      <div className="flex flex-col gap-4 md:gap-6">{children}</div>
    </section>
  );
}
