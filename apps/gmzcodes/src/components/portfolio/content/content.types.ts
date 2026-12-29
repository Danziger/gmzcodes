import type { HttpsStringOrInternalPath } from '@/components/common/link/link.types';

export interface ProfileLink {
  id: string;
  href: HttpsStringOrInternalPath;
  label: string;
}
