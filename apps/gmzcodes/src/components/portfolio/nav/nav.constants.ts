import type { NavItem } from './nav.types';

export const navItems = [
  {
    id: 'libs',
    href: '/libs',
    label: 'Libs',
  },
  {
    id: 'blog',
    href: '/blog',
    label: 'Blog',
  },
  {
    id: 'stack',
    href: '/stack',
    label: 'Stack',
  },
  {
    id: 'cv',
    href: '/dani-gamez-franco-cv-2026.12.28.pdf',
    label: 'CV',
  },
] as const satisfies readonly NavItem[];
