import type { HttpsUrlString } from '@/components/common/link/link.types';

export interface RecognitionItem {
  id: string;
  label: string;
  detail: string;
  href?: HttpsUrlString;
}
