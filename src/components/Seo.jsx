import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { seoPages, siteUrl } from '../seo';

export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const page = seoPages[path];
    const setMeta = (selector, value) => {
      const element = document.querySelector(selector);
      if (element) element.content = value;
    };
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    if (!page) {
      canonical.remove();
      return;
    }
    const [title, description] = page;
    const url = siteUrl + (path === '/' ? '/' : path + '/');
    document.title = title;
    canonical.href = url;
    setMeta('meta[name="title"]', title);
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', url);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta('meta[name="twitter:url"]', url);
  }, [pathname]);
  return null;
}
