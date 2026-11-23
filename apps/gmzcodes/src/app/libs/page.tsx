import type { Metadata } from 'next';

import { LibsPage } from '@/components/pages/libs/libs.page';

export const metadata: Metadata = {
  title: 'Libs - GMZcodes',
  alternates: { canonical: '/libs' },
};

export default function Page() {
  return <LibsPage />;
}
