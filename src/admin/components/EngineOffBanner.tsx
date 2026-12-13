import { PowerOff } from 'lucide-react';
import type { EngineState } from '../api/types';

/** Banner shown whenever any engine payload says the engine is off. */
export default function EngineOffBanner({ state }: { state: EngineState | undefined }) {
  if (state !== 'disabled') return null;
  return (
    <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-300/30 bg-amber-300/10 px-4 py-3" role="status">
      <PowerOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
      <div>
        <p className="font-semibold text-amber-100">Face engine is switched off</p>
        <p className="text-sm text-amber-100/70">
          Face recognition is turned off on this deployment, so there are no live metrics. Check-in falls back to manual
          entry until it is switched on.
        </p>
      </div>
    </div>
  );
}
