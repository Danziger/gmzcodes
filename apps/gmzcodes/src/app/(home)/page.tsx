import { HomePage } from '@/components/pages/home/home.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/');

export default function Page() {
  return <HomePage />;
}
