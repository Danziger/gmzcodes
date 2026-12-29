import { StylingPage } from '@/components/pages/styling/styling.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/libs/styling', '@gmzcodes/styling - GMZcodes');

export default function Page() {
  return <StylingPage />;
}
