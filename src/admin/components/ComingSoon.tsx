import { Sparkles } from 'lucide-react';

/** Shown in place of a feature the backend doesn't implement yet. Never shows fake data. */
export default function ComingSoon({ feature, description }: { feature: string; description?: string }) {
  return (
    <div className="glass-card flex flex-col items-center px-6 py-14 text-center" role="status">
      <Sparkles className="h-8 w-8 text-cyan" aria-hidden="true" />
      <p className="mt-3 text-lg font-semibold">{feature} is coming soon</p>
      <p className="mt-1 max-w-md text-sm text-white/50">
        {description ?? 'This feature is planned. It will appear here automatically once it is available.'}
      </p>
    </div>
  );
}
