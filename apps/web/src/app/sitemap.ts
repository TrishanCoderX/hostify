import type { MetadataRoute } from 'next';

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: BASE,              lastModified: now, changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${BASE}/command`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE}/occasions`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/plating`,   lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/fridge`,    lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/pricing`,   lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/workflow`,  lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/signin`,    lastModified: now, changeFrequency: 'yearly',  priority: 0.4 },
    { url: `${BASE}/signup`,    lastModified: now, changeFrequency: 'yearly',  priority: 0.5 },
  ];
}
