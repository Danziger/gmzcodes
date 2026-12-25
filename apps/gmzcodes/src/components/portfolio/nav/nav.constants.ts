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
    id: 'cv',
    href: '/dani-gamez-franco-cv-2026.02.11.pdf',
    label: 'CV',
  },
] as const satisfies readonly NavItem[];
