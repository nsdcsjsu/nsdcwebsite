import { event } from '../data/event';
import { Section } from './Section';
import { TrackCard } from './TrackCard';

export function Tracks() {
  return (
    <Section
      id="tracks"
      eyebrow="Tracks"
      title="Choose your lens."
      description="Teams pick one track at submission."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {event.tracks.map((track, index) => (
          <TrackCard key={track.id} track={track} index={index} />
        ))}
      </div>
    </Section>
  );
}
