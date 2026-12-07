import { event } from '../data/event';
import { ExternalLink } from './ExternalLink';
import { Section } from './Section';

export function SponsorGrid() {
  return (
    <Section
      className="min-h-[60vh]"
      id="sponsors"
      headingLevel="h1"
      eyebrow="Sponsors"
      title="Partner with the next wave of student builders."
      description="Meet the sponsors supporting AI Genesis Hacks."
    >
      {event.sponsors.length === 0 ? (
        <div className="bezel rounded-2xl border border-dashed border-line bg-panel/50 px-6 py-12 text-center">
          <p className="font-display text-xl font-bold text-snow">Sponsor lineup coming soon</p>
          <p className="mx-auto mt-3 max-w-xl text-fog">
            Interested in supporting meals, prizes, or mentorship? Reach the organizing team at{' '}
            <a className="font-medium text-cta underline-offset-2 hover:underline" href={`mailto:${event.contactEmail}`}>
              {event.contactEmail}
            </a>
            .
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-wrap items-center justify-center gap-x-16 gap-y-10 py-8 sm:py-12">
            {event.sponsors.map((sponsor) => {
              const logo = sponsor.image ? (
                <img src={sponsor.image} alt={sponsor.name} className="h-auto max-h-24 w-64 max-w-full object-contain sm:w-80" />
              ) : (
                <span className="font-display text-5xl font-bold text-snow sm:text-6xl">{sponsor.name}</span>
              );
              return (
                <li key={sponsor.name} className="flex max-w-full justify-center">
                  {sponsor.href ? <ExternalLink href={sponsor.href}>{logo}</ExternalLink> : logo}
                </li>
              );
            })}
          </ul>
          <p className="mt-8 text-fog">
            Interested in sponsoring? Reach the organizing team at{' '}
            <a className="font-medium text-cta underline-offset-2 hover:underline" href={`mailto:${event.contactEmail}`}>
              {event.contactEmail}
            </a>
            .
          </p>
        </>
      )}
    </Section>
  );
}
