import { Construction } from 'lucide-react';

/** Temporary page for console sections that later prompts build out. */
export default function PlaceholderPage({ title, comingSoon = false }: { title: string; comingSoon?: boolean }) {
  return (
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="glass-card mt-6 flex flex-col items-center px-6 py-16 text-center">
        <Construction className="h-8 w-8 text-cyan" aria-hidden="true" />
        <p className="mt-3 font-medium">{comingSoon ? 'Coming soon' : 'This page is being built'}</p>
        <p className="mt-1 max-w-md text-sm text-white/50">
          {comingSoon
            ? 'This feature is planned. It will appear here once it is available.'
            : 'The data for this section is ready on the backend; the page itself arrives in the next update.'}
        </p>
      </div>
    </div>
  );
}
