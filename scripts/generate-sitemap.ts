import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { ITEMS_PER_PAGE } from '../src/lib/components';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SITEMAP_PATH = path.join(ROOT_DIR, 'public', 'sitemap.xml');
const REGISTRY_PATH = path.join(ROOT_DIR, 'registry.json');

const SITE_URL = 'https://easyui.site';

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
}

export function generateSitemap(): void {
  const lastmod = (filePath: string): string => {
    try {
      return execFileSync('git', ['log', '-1', '--format=%cs', '--', path.relative(ROOT_DIR, filePath)], {
        cwd: ROOT_DIR,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim() || '2026-01-01';
    } catch {
      return '2026-01-01';
    }
  };
  const siteLastmod = lastmod(path.join(ROOT_DIR, 'index.html'));

  const entries: SitemapEntry[] = [
    // 1. Homepage
    {
      loc: `${SITE_URL}/`,
      lastmod: siteLastmod,
      changefreq: 'weekly',
      priority: '1.0',
    },
    // 2. All Components Directory
    {
      loc: `${SITE_URL}/components`,
      lastmod: siteLastmod,
      changefreq: 'daily',
      priority: '0.9',
    },
    {
      loc: `${SITE_URL}/skill`,
      lastmod: lastmod(path.join(ROOT_DIR, 'src', 'components', 'skills', 'SkillPage.tsx')),
      changefreq: 'monthly',
      priority: '0.80',
    },
    {
      loc: `${SITE_URL}/sponsors`,
      lastmod: lastmod(path.join(ROOT_DIR, 'src', 'components', 'sponsors', 'SponsorsPage.tsx')),
      changefreq: 'monthly',
      priority: '0.70',
    },
    // 3. Documentation Topics
    {
      loc: `${SITE_URL}/docs/introduction`,
      lastmod: lastmod(path.join(ROOT_DIR, 'src', 'components', 'docs', 'sections', 'DocIntroduction.tsx')),
      changefreq: 'weekly',
      priority: '0.85',
    },
    {
      loc: `${SITE_URL}/docs/quick-start`,
      lastmod: lastmod(path.join(ROOT_DIR, 'src', 'components', 'docs', 'sections', 'DocQuickStart.tsx')),
      changefreq: 'weekly',
      priority: '0.85',
    },
    {
      loc: `${SITE_URL}/docs/architecture`,
      lastmod: lastmod(path.join(ROOT_DIR, 'src', 'components', 'docs', 'sections', 'DocArchitecture.tsx')),
      changefreq: 'weekly',
      priority: '0.80',
    },
    {
      loc: `${SITE_URL}/docs/collaboration`,
      lastmod: lastmod(path.join(ROOT_DIR, 'src', 'components', 'docs', 'sections', 'DocCollaboration.tsx')),
      changefreq: 'weekly',
      priority: '0.75',
    },
    {
      loc: `${SITE_URL}/docs/seo`,
      lastmod: lastmod(path.join(ROOT_DIR, 'src', 'components', 'docs', 'sections', 'DocSEO.tsx')),
      changefreq: 'weekly',
      priority: '0.80',
    },
  ];

  // 4. Read registry.json for all components
  if (fs.existsSync(REGISTRY_PATH)) {
    try {
      const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf-8'));
      const items = registry.items || [];

      const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
      for (let page = 2; page <= totalPages; page++) {
        entries.push({
          loc: `${SITE_URL}/components/page/${page}`,
          lastmod: siteLastmod,
          changefreq: 'daily',
          priority: '0.80',
        });
      }

      // Add each component (dynamically discovered from registry.json)
      for (const item of items) {
        if (item.name) {
          entries.push({
            loc: `${SITE_URL}/components/${item.name}`,
            lastmod: item.createdAt ? item.createdAt.slice(0, 10) : lastmod(path.join(ROOT_DIR, 'src', 'components', 'ui', `${item.name}.meta.ts`)),
            changefreq: 'weekly',
            priority: '0.85',
          });
        }
      }
    } catch (e: any) {
      console.warn(`Could not parse registry for sitemap: ${e.message}`);
    }
  }

  // Generate XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  fs.writeFileSync(SITEMAP_PATH, xml, 'utf-8');
  console.log(`✓ Generated sitemap.xml with ${entries.length} URLs at public/sitemap.xml`);

  // Also copy to dist if dist directory exists
  const distDir = path.join(ROOT_DIR, 'dist');
  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf-8');
  }
}

// Allow direct CLI invocation
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log('🗺️ EasyUI Dynamic Sitemap Generator');
  console.log('------------------------------------');
  generateSitemap();
  console.log('✨ Sitemap generation completed!');
}
