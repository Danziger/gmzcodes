import essayStyles from './blog-stack.module.scss';

import { Link } from '@/components/common/link/link.component';
import { PageHeader } from '@/components/common/page-header/page-header.component';
import styles from '@/styles/site-page.module.scss';

export function BlogStackPage() {
  return (
    <main className={styles.main}>
      <PageHeader
        variant="page"
        title="How I pick a stack"
        description="Most products I ship start from the same place: TypeScript end to end, a React UI, and a backend I can still reason about on a Friday afternoon. That is a default, not a religion. The useful part is knowing when to keep it, when to simplify it, and when to leave it."
        hasBottomSeparator
        hasBottomMargin
      />
      <article className={essayStyles.essay}>
        <h2>TypeScript across the product</h2>
        <p>
          I default to JS/TS because one language across UI, API, and shared contracts removes a tax
          I have paid on mixed stacks: duplicated types, drifted validation, and meetings whose only
          job is to reconcile two models of the same thing.
        </p>
        <p>
          For wallets, trading UIs, payment SDKs, and most SaaS products, that tax is larger than the
          benefit of a second language. tRPC or an equivalent contract keeps the client honest.
          Postgres keeps the data honest. The team can move a feature without translating it twice.
        </p>
        <p>
          I still leave this default. Browser extensions, wallet cryptography, and some performance
          hotspots want a narrower tool. Rust and WebAssembly are interesting when the runtime is the
          product, not when they are a badge. If a boundary is irreversible, keys, funds, recovery, I
          will spend complexity there even if the rest of the app stays boring.
        </p>

        <h2>Simplicity and time to market</h2>
        <p>
          A product that ships teaches you more than a perfect architecture that is still in review.
          I would rather put a lean version in front of users, then tighten the parts that earned the
          extra work.
        </p>
        <p>
          That does not mean careless code. It means refusing speculative layers. I keep module
          boundaries clean, I keep types strict, and I delay infrastructure that only pays off at a
          scale we do not have. Premature polish is expensive twice: once to build, and again when
          the product changes and the polish has to be rebuilt.
        </p>
        <p>
          The exception is the same as above. Security, custody, money movement, and data integrity
          are poor places to clean it up later. Those get the slower path on day one.
        </p>

        <h2>Scale, cost, and leaving a default</h2>
        <p>
          Managed platforms are the right start. Supabase, Vercel, and similar tools buy auth, data,
          and deploys at a speed a small team cannot match by hand. Spotted is a concrete case: after
          stabilizing the product, infrastructure and API cost came down 30–40% by cutting waste, not
          by rewriting the company.
        </p>
        <p>
          The inflection points are usually obvious if you look at the bill and the bottlenecks.
          Queries that fight the hosted model. Auth or file flows that cost more than they should.
          Latency that the platform cannot give you. Vendor limits that start shaping the product. At
          that point I move the expensive part, not the whole system for sport. Sometimes that is a
          different database or host. Sometimes it is pulling one hot path out of the managed default
          and leaving the rest alone.
        </p>
        <p>
          I use the same rule for frontend state and app structure. CoW Swap is a current example:
          migrate the painful Redux core toward Jotai, fix the hooks and performance issues, and
          leave the parts that still work. Scale is a series of specific moves.
        </p>

        <h2>What I reach for first</h2>
        <p>
          TypeScript, React / Next.js, Node.js, tRPC, PostgreSQL, and Viem / Wagmi when the product
          touches EVM. Jotai when client state needs to stay local and sharp. That list will change.
          The habit should not: pick the stack that lets the product ship, then spend complexity
          where failure is expensive.
        </p>
        <p className={styles.nav}>
          <Link href="/blog">← Blog</Link>
          {' · '}
          <Link href="/">Home</Link>
        </p>
      </article>
    </main>
  );
}
