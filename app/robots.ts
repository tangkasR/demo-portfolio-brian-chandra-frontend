import type { MetadataRoute } from 'next';
import { resolveSiteUrl } from '@/lib/site-url';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = resolveSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/pbc-login', '/portfolio/'],
      },
    ],
    sitemap: `${siteUrl.origin}/sitemap.xml`,
  };
}
