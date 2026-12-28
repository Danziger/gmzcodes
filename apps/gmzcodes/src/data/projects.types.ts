import type { HttpsUrlString } from '@/components/common/link/link.types';

export interface Project {
  id: string;
  title: string;
  role: string;
  org: string;
  period: string;
  summary: string;
  stack: readonly string[];
  href?: HttpsUrlString;
  caseStudyHref?: `/${ string }`;
  featured?: boolean;
}
