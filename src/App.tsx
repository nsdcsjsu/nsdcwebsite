import { useEffect } from 'react';
import { About } from './components/About';
import { Awards } from './components/Awards';
import { FadeIn } from './components/FadeIn';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OrganizerGrid } from './components/OrganizerGrid';
import { Rules } from './components/Rules';
import { SponsorGrid } from './components/SponsorGrid';
import { Timeline } from './components/Timeline';
import { Tracks } from './components/Tracks';
import { usePath } from './lib/router';

function Home() {
  return (
    <>
      <Hero />
      <FadeIn>
        <About />
      </FadeIn>
      <FadeIn>
        <Tracks />
      </FadeIn>
      <FadeIn>
        <Timeline />
      </FadeIn>
      <FadeIn>
        <Awards />
      </FadeIn>
      <FadeIn>
        <FAQ />
      </FadeIn>
      <FadeIn>
        <Rules />
      </FadeIn>
    </>
  );
}

const titles = { '/': null, '/organizers': 'Organizers', '/sponsors': 'Sponsors' } as const;
const homeTitle = document.title;

export default function App() {
  const path = usePath();
  useEffect(() => {
    const t = titles[path];
    document.title = t ? `${t} — AI Genesis Hacks 2027` : homeTitle;
  }, [path]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header path={path} />
      <main id="main">
        {path === '/organizers' ? <OrganizerGrid /> : path === '/sponsors' ? <SponsorGrid /> : <Home />}
      </main>
      <Footer />
    </>
  );
}
