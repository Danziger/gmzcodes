import type { Metadata } from 'next';

import { HomePage } from '@/components/pages/home/home.page';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function Page() {
  return <HomePage />;
}
