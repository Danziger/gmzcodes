import { CorrePage } from '@/components/pages/corre/corre.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/libs/corre', '@gmzcodes/corre - GMZcodes');

export default function Page() {
  return <CorrePage />;
}
