import type { EventTrack } from '../data/event';
import { cn } from '../lib/cn';

const themes: Record<string, { ring: string; glow: string; letter: string; rule: string }> = {
  impact: { ring: 'border-impact/55', glow: 'bg-impact', letter: 'text-impact', rule: 'bg-impact' },
  security: { ring: 'border-security/60', glow: 'bg-security', letter: 'text-security', rule: 'bg-security' },
  intelligence: {
    ring: 'border-intelligence/70',
    glow: 'bg-intelligence',
    letter: 'text-intelligence',
    rule: 'bg-intelligence',
  },
  adobe: { ring: 'border-cta/60', glow: 'bg-cta', letter: 'text-cta', rule: 'bg-cta' },
};

type TrackCardProps = {
  track: EventTrack;
  index: number;
};

export function TrackCard({ track, index }: TrackCardProps) {
  const theme = themes[track.id] ?? themes.impact;
  const number = String(index + 1).padStart(2, '0');
  return (
    <article className={cn('bezel relative overflow-hidden rounded-2xl border bg-panel/80 p-6', theme.ring)}>
      <span className={cn('absolute top-0 left-0 h-1 w-full', theme.glow)} aria-hidden="true" />
      <span
        className={cn(
          'pointer-events-none absolute -top-2 right-3 font-display text-8xl leading-none font-bold opacity-15 select-none',
          theme.letter,
        )}
        aria-hidden="true"
      >
        {number}
      </span>
      <p className="relative font-display text-xs font-semibold tracking-[0.22em] text-fog uppercase">
        Track {number}
      </p>
      <h3 className="relative mt-3 font-display text-3xl font-bold tracking-tight text-snow">{track.name}</h3>
      <span className={cn('relative mt-4 block h-0.5 w-12 rounded-full', theme.rule)} aria-hidden="true" />
      <p className="relative mt-4 text-sm leading-relaxed text-fog sm:text-base">{track.description}</p>
    </article>
  );
}
