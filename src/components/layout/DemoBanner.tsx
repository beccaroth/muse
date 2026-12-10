import { isDemo } from '@/lib/db';
import { exitDemo } from '@/lib/demo/demoClient';

/** Shown on every signed-in page while the tab is in demo mode. */
export function DemoBanner() {
  if (!isDemo) return null;

  return (
    <div className="bg-primary text-primary-foreground text-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center">
        <span>
          You're exploring a demo with sample data. Changes stay in this tab and disappear
          when you close it.
        </span>
        <button
          type="button"
          onClick={exitDemo}
          className="font-medium underline underline-offset-4 hover:no-underline"
        >
          Exit demo
        </button>
      </div>
    </div>
  );
}
