import { event, type Award } from '../data/event';
import { Section } from './Section';

function awardFrame({ name, kind }: Award) {
  if (kind === 'additional') return 'bezel border border-cta/60 bg-panel/80';
  if (/impact/i.test(name)) return 'bezel border border-impact/55 bg-impact/10';
  if (/security/i.test(name)) return 'bezel border border-security/60 bg-security/10';
  return 'bezel border border-intelligence/70 bg-intelligence/10';
}

const groups = [
  {
    kind: 'track',
    title: 'Track prizes',
    note: 'Enter one track and compete for its prize.',
    label: 'Track award',
    columns: 'lg:grid-cols-3',
  },
  {
    kind: 'additional',
    title: 'Additional prizes',
    note: 'Sponsor prizes that sit on top of your track.',
    label: 'Sponsor prize',
    columns: 'sm:grid-cols-2',
  },
] as const;

export function Awards() {
  return (
    <Section
      id="awards"
      eyebrow="Awards"
      title="Track prizes and sponsor prizes."
      description="Monetary prize values will be published only after events leadership confirms them."
    >
      {groups.map((group) => (
        <div key={group.kind} className="mt-10 first:mt-0">
          <h3 className="font-display text-xl font-bold text-snow">{group.title}</h3>
          <p className="mt-1 text-sm text-fog">{group.note}</p>
          <ul className={`mt-4 grid gap-4 ${group.columns}`}>
            {event.awards
              .filter((award) => award.kind === group.kind)
              .map((award) => {
                const sponsor = event.sponsors.find((item) => item.id === award.sponsorId);
                return (
                  <li key={award.name} className={`rounded-2xl p-6 ${awardFrame(award)}`}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs tracking-[0.16em] text-fog uppercase">{group.label}</p>
                      {sponsor ? (
                        <img src={sponsor.logo} alt={`Sponsored by ${sponsor.name}`} className="h-4 w-auto shrink-0" />
                      ) : null}
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-snow">{award.name}</p>
                    {award.eligibility ? <p className="mt-2 text-sm text-fog">{award.eligibility}</p> : null}
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </Section>
  );
}
