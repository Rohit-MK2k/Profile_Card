import { PanelsTopLeft } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';

export function PortfolioHeader() {
  return (
    <header className="border-b bg-card/80">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <PanelsTopLeft className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Portfolio</span>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
