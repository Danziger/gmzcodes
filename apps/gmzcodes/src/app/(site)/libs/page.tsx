import { LibsPage } from '@/components/pages/libs/libs.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/libs', 'Libs - GMZcodes');

export default function Page() {
  return <LibsPage />;
}
