import { StackPage } from '@/components/pages/stack/stack.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/stack', 'Stack - GMZcodes');

export default function Page() {
  return <StackPage />;
}
