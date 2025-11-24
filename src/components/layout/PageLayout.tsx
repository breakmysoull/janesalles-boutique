import { ReactNode } from 'react';

interface PageLayoutProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function PageLayout({ title, description, children, className = "" }: PageLayoutProps) {
  return (
    <div className={`min-h-screen ${className}`}>
      <section className="py-16">
        <div className="container mx-auto px-4">
          {children}
        </div>
      </section>
    </div>
  );
}
