import type { ReactNode } from 'react';

export type MenuOpenChange = (open: boolean) => void;

export interface MenuProps {
  isOpen: boolean;
  onOpenChange: MenuOpenChange;
  children: ReactNode;
}
