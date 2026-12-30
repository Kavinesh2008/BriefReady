import type { ReactNode } from 'react';

export interface MainContentProps {
  children: ReactNode;
  className?: string;
}

export function MainContent({ children, className = '' }: MainContentProps) {
  return (
    <main className={`min-w-0 flex-1 overflow-x-hidden ${className}`}>
      {children}
    </main>
  );
}
