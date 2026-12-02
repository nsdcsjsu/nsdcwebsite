export const sectionNav = [
  { id: 'about', label: 'About' },
  { id: 'tracks', label: 'Tracks' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'awards', label: 'Awards' },
  { id: 'faq', label: 'FAQ' },
  { id: 'rules', label: 'Rules' },
] as const;

export const pageNav = [
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/organizers', label: 'Organizers' },
] as const;
