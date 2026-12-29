import { Dialog } from '@base-ui/react/dialog';

import type { NavItem } from './nav.types';

export const NAV_MENU_ID = 'nav-menu';

export const navMenuHandle = Dialog.createHandle();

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
    href: '/dani-gamez-franco-cv-2026.12.28.pdf',
    label: 'CV',
  },
] as const satisfies readonly NavItem[];
