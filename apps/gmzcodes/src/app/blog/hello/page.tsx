import { BlogHelloPage } from '@/components/pages/blog-hello/blog-hello.page';
import { routeMetadata } from '@/components/document/document.constants';

export const metadata = routeMetadata('/blog/hello', 'Hello - GMZcodes');

export default function Page() {
  return <BlogHelloPage />;
}
