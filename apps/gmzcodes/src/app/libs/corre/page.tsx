import type { Metadata } from 'next';

import { CorrePage } from '@/components/pages/corre/corre.page';

export const metadata: Metadata = {
  title: '@gmzcodes/corre - GMZcodes',
  alternates: { canonical: '/libs/corre' },
};

export default function Page() {
  return <CorrePage />;
}
