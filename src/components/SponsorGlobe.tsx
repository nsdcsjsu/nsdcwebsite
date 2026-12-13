import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import type { Sponsor } from '../data/event';
import { ExternalLink } from './ExternalLink';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const RADIUS = 32; // percent of the globe's width
const DRAG_THRESHOLD = 6; // px of movement before a press counts as a drag
const MAX_PITCH = 0.7;
/** The wireframe only helps the globe read as a globe while there are few logos. */
const WIREFRAME_BELOW = 6;

function position(index: number, count: number) {
  return {
    lat: Math.asin(((index + 0.5) / count) * 2 - 1) * 0.6,
    lon: index * GOLDEN_ANGLE,
  };
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  return reduced;
}

export function SponsorGlobe({ sponsors }: { sponsors: Sponsor[] }) {
  const reducedMotion = usePrefersReducedMotion();
  // Start with the logos spread evenly across the front.
  const [view, setView] = useState({ yaw: (-GOLDEN_ANGLE * (sponsors.length - 1)) / 2, pitch: 0 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const spinning = !reducedMotion && !paused && !hovered && !focused;

  useEffect(() => {
    if (!spinning) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const elapsed = Math.min(now - last, 100);
      last = now;
      if (!drag.current) setView((v) => ({ ...v, yaw: v.yaw + elapsed * 0.00025 }));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [spinning]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    const dx = e.clientX - current.x;
    const dy = e.clientY - current.y;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      current.moved = true;
      suppressClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    current.x = e.clientX;
    current.y = e.clientY;
    setView((v) => ({
      yaw: v.yaw + dx * 0.01,
      pitch: Math.max(-MAX_PITCH, Math.min(MAX_PITCH, v.pitch + dy * 0.006)),
    }));
  };

  const endDrag = () => {
    drag.current = null;
  };

  const onClickCapture = (e: MouseEvent) => {
    if (!suppressClick.current) return;
    e.preventDefault();
    e.stopPropagation();
    suppressClick.current = false;
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div
        data-testid="sponsor-globe"
        className="relative aspect-square cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHovered(false);
          if (!drag.current?.moved) endDrag();
        }}
        onClickCapture={onClickCapture}
      >
        {sponsors.length < WIREFRAME_BELOW ? (
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full text-cta opacity-20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="0.3">
            <circle cx="50" cy="50" r="44" />
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx="50" cy="50" rx={44 * Math.abs(Math.sin(view.yaw + (i * Math.PI) / 3))} ry="44" />
            ))}
            <ellipse cx="50" cy="50" rx="44" ry={44 * Math.abs(Math.sin(view.pitch))} />
            <path d="M12 28H88M12 72H88" />
          </svg>
        ) : null}
        <ul>
          {sponsors.map((sponsor, index) => {
            const { lat, lon } = position(index, sponsors.length);
            const x = Math.cos(lat) * Math.sin(lon + view.yaw);
            const y0 = Math.sin(lat);
            const z0 = Math.cos(lat) * Math.cos(lon + view.yaw);
            const y = y0 * Math.cos(view.pitch) - z0 * Math.sin(view.pitch);
            const z = y0 * Math.sin(view.pitch) + z0 * Math.cos(view.pitch);
            const depth = (z + 1) / 2;
            return (
              <li
                key={sponsor.id}
                className="absolute w-28 sm:w-44"
                style={{
                  left: `${50 + x * RADIUS}%`,
                  top: `${50 - y * RADIUS}%`,
                  transform: `translate(-50%, -50%) scale(${0.65 + 0.35 * depth})`,
                  opacity: 0.3 + 0.7 * depth,
                  zIndex: Math.round(depth * 100),
                }}
              >
                <ExternalLink
                  href={sponsor.url}
                  draggable={false}
                  className="flex min-h-11 items-center justify-center rounded-lg p-1"
                  onFocus={(e) => {
                    // Keyboard focus turns the logo to the front; a mouse press must not move it.
                    if (!e.currentTarget.matches(':focus-visible')) return;
                    setFocused(true);
                    setView({ yaw: -lon, pitch: lat });
                  }}
                  onBlur={() => setFocused(false)}
                >
                  <img src={sponsor.logo} alt={sponsor.name} draggable={false} className="h-auto max-h-12 w-full object-contain" />
                </ExternalLink>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-fog">
        <p>Drag to rotate · Tap a logo to visit</p>
        {reducedMotion ? null : (
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1.5 hover:text-snow"
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? 'Resume rotation' : 'Pause rotation'}
          </button>
        )}
      </div>
    </div>
  );
}
