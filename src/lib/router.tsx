import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';

export type PagePath = '/' | '/organizers' | '/sponsors';

export function normalizePath(pathname: string): PagePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean === '/organizers' || clean === '/sponsors' ? clean : '/';
}

export function usePath(): PagePath {
  const [path, setPath] = useState<PagePath>(() => normalizePath(window.location.pathname));
  useEffect(() => {
    const sync = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', sync);
    window.addEventListener('app:navigate', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('app:navigate', sync);
    };
  }, []);
  return path;
}

export function navigate(to: string) {
  window.history.pushState({}, '', to);
  window.dispatchEvent(new Event('app:navigate'));
  window.scrollTo(0, 0);
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: PagePath };

/** Client-side link for the site's own pages; falls back to a normal anchor for modified clicks. */
export function Link({ to, onClick, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest} />;
}
