import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { seoPages, siteUrl } from '../src/seo.js';

const template = await readFile('dist/index.html', 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
for (const [path, [title, description]] of Object.entries(seoPages)) {
  const url = siteUrl + (path === '/' ? '/' : path + '/');
  let html = template.replace(/<title>[^<]*<\/title>/, '<title>' + escape(title) + '</title>');
  for (const key of ['name="title"', 'property="og:title"', 'name="twitter:title"']) {
    html = html.replace(new RegExp('(<meta ' + key + ' content=")[^"]*(")'), '$1' + escape(title) + '$2');
  }
  for (const key of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    html = html.replace(new RegExp('(<meta ' + key + '\\s+content=")[^"]*(")'), '$1' + escape(description) + '$2');
  }
  for (const key of ['property="og:url"', 'name="twitter:url"']) {
    html = html.replace(new RegExp('(<meta ' + key + ' content=")[^"]*(")'), '$1' + url + '$2');
  }
  html = html.replace('</head>', '  <link rel="canonical" href="' + url + '" />\n</head>');
  const dir = path === '/' ? 'dist' : 'dist' + path;
  await mkdir(dir, { recursive: true });
  await writeFile(dir + '/index.html', html);
}
const urls = Object.keys(seoPages).map(path => '  <url><loc>' + siteUrl + (path === '/' ? '/' : path + '/') + '</loc></url>').join('\n');
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + siteUrl + '/sitemap.xml\n');
