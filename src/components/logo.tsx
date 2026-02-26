import { BarChart3 } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 font-headline text-xl font-bold tracking-tighter text-foreground">
      <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <BarChart3 className="size-5" />
      </div>
      AttendFlow
    </div>
  );
}
