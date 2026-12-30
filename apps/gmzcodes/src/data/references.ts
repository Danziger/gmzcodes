import type { HttpsUrlString } from '@/components/common/link/link.types';

export interface ProfileReference {
  id: string;
  name: string;
  role: string;
  quote: string;
  linkedInUrl: HttpsUrlString;
}

/**
 * Public LinkedIn recommendations. Quotes are excerpts of the published text.
 * Keep names, roles, and wording aligned with LinkedIn. Sync stays manual.
 */
export const profileReferences = [
  {
    id: 'matias-parij',
    name: 'Matias Parij',
    role: 'CTO, Community Labs',
    quote:
      'Dani is not only a technically strong engineer but also a thoughtful teammate who takes ownership and consistently raises the bar for quality and innovation.',
    linkedInUrl: 'https://www.linkedin.com/in/matias-parij',
  },
  {
    id: 'alex-ragalie',
    name: 'Alex Ragalie',
    role: 'Senior Software Engineer',
    quote:
      'By far one of the best engineers I\'ve ever worked with, it\'s been a pleasure to write great code with him shoulder to shoulder each day for almost one year.',
    linkedInUrl: 'https://www.linkedin.com/in/aragalie',
  },
] as const satisfies readonly ProfileReference[];
