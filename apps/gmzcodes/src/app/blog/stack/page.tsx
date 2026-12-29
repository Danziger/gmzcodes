import { BlogStackPage } from '@/components/pages/blog-stack/blog-stack.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/blog/stack', 'How I pick a stack - GMZcodes');

export default function Page() {
  return <BlogStackPage />;
}
