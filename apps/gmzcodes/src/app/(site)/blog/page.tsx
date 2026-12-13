import { BlogPage } from '@/components/pages/blog/blog.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/blog', 'Blog - GMZcodes');

export default function Page() {
  return <BlogPage />;
}
