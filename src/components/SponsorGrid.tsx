import { event } from '../data/event';
import { Section } from './Section';
import { SponsorGlobe } from './SponsorGlobe';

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
          <SponsorGlobe sponsors={event.sponsors} />
          {event.sponsorTiers.length > 0 ? (
            <div className="mt-12">
              <h2 className="font-display text-2xl font-bold text-snow">Partnership tiers</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {event.sponsorTiers.map((tier) => (
                  <li key={tier.id} className="bezel rounded-xl border border-line bg-panel/80 p-5">
                    <h3 className="font-display text-xl font-bold text-snow">{tier.name}</h3>
                    <ul className="mt-2 space-y-1 text-sm text-fog">
                      {tier.benefits.map((benefit) => (
                        <li key={benefit}>{benefit}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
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
