// A page's title, description and address, for search results and for the card
// a shared link shows (WhatsApp, Facebook, Messages read the og: tags). The
// image, site name and card type are the same everywhere, so they live in
// +html.tsx; the per-page tags here replace the root layout's by name/property
// (expo-router's Head dedupes them), and Head renders only on the focused
// screen. Helmet takes no fragments, so each tag is its own child.
import Head from 'expo-router/head';

import { SITE_URL } from '@/lib/site';

export function PageMeta({ title, description, path }: { title: string; description: string; path?: string }) {
  const url = path === undefined ? undefined : `${SITE_URL}${path}`;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {url ? <meta property="og:url" content={url} /> : null}
      {url ? <link rel="canonical" href={url} /> : null}
    </Head>
  );
}
