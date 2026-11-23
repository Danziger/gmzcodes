import type { Metadata } from 'next';

import { BlogHelloPage } from '@/components/pages/blog-hello/blog-hello.page';

export const metadata: Metadata = {
  title: 'Hello - GMZcodes',
  alternates: { canonical: '/blog/hello' },
};

export default function Page() {
  return <BlogHelloPage />;
}
