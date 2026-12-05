import { event } from '../data/event';
import { Section } from './Section';

function awardFrame(name: string) {
  if (/adobe/i.test(name)) return 'bezel border border-cta/60 bg-panel/80';
  if (/impact/i.test(name)) return 'bezel border border-impact/55 bg-impact/10';
  if (/security/i.test(name)) return 'bezel border border-security/60 bg-security/10';
  if (/intelligence/i.test(name)) return 'bezel border border-intelligence/70 bg-intelligence/10';
  return 'bezel border border-line bg-panel/80';
}

export function Awards() {
  return (
    <Section
      id="awards"
      eyebrow="Awards"
      title="Four categories. Prize amounts coming later."
      description="Winning teams are recognized in each track, plus a prize sponsored by Adobe. Monetary prize values will be published only after events leadership confirms them."
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {event.awards.map((award) => (
          <li
            key={award.name}
            className={`rounded-2xl p-6 ${awardFrame(award.name)}`}
          >
            <p className="text-xs tracking-[0.16em] text-fog uppercase">
              {award.sponsor ? 'Sponsor prize' : 'Track award'}
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-snow">{award.name}</p>
            {award.sponsor ? (
              <img src={award.sponsor.logo} alt={`Sponsored by ${award.sponsor.name}`} className="mt-4 h-8 w-auto" />
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}
