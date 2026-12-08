import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  as?: 'div' | 'article' | 'li';
  className?: string;
}

export function Card({ children, as: Tag = 'div', className = '' }: CardProps) {
  return <Tag className={`rounded-md border border-line bg-white ${className}`}>{children}</Tag>;
}
