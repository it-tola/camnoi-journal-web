import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ title, description, actions, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>

        {description && <p className="mt-5 max-w-2xl text-lg text-black/90">{description}</p>}

        {children}
      </div>

      {actions && <div className="shrink-0">{actions}</div>}
    </header>
  );
}
