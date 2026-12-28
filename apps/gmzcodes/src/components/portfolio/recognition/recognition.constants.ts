import type { RecognitionItem } from './recognition.types';

export const recognitionItems = [
  {
    id: 'one-page-love',
    label: 'One Page Love',
    detail: 'Featured site',
    href: 'https://onepagelove.com/gmzcodes',
  },
  {
    id: 'stack-overflow',
    label: 'Stack Overflow',
    detail: 'Top 1.5% globally, top 1% in JavaScript and React',
    href: 'https://stackoverflow.com/users/3723993/danziger',
  },
  {
    id: 'summa',
    label: 'Computer Science, Summa Cum Laude',
    detail: 'UAB, top of class',
  },
] as const satisfies readonly RecognitionItem[];
