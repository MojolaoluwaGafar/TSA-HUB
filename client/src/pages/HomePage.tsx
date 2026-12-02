import { useQuery } from '@tanstack/react-query';
import { TRACKS, TRACK_LABELS, type HealthResponse, type Track } from '@tsa-hub/shared';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

// Literal class names so Tailwind can see them at build time.
const trackChip: Record<Track, string> = {
  fullstack: 'bg-track-fullstack-tint text-track-fullstack',
  data: 'bg-track-data-tint text-track-data',
  cyber: 'bg-track-cyber-tint text-track-cyber',
  design: 'bg-track-design-tint text-track-design',
};

export function HomePage() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => api<HealthResponse>('/health'),
  });

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">TSA Hub</h1>

      <div className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Foundations check</h2>
        <p className="text-sm text-muted-foreground">
          API:{' '}
          {health.isPending
            ? 'checking…'
            : health.isError
              ? `unreachable (${health.error.message})`
              : `${health.data.status}, database ${health.data.db}`}
        </p>
        <ul className="flex flex-wrap gap-2">
          {TRACKS.map((track) => (
            <li
              key={track}
              className={cn('rounded-full px-3 py-1 text-xs font-semibold', trackChip[track])}
            >
              {TRACK_LABELS[track]}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
