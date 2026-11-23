import type { Metadata } from 'next';

import { BlogPage } from '@/components/pages/blog/blog.page';

export const metadata: Metadata = {
  title: 'Blog - GMZcodes',
  alternates: { canonical: '/blog' },
};

export default function Page() {
  return <BlogPage />;
}
