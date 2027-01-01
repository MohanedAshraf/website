import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const pages = ['', '/about', '/experience', '/experience/projects', '/experience/projects/rakiz', '/contact'];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({ url: SITE_URL + path }));
}
