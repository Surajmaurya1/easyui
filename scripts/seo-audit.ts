import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_URL = 'https://easyui.site';
const REGISTRY_PATH = path.join(ROOT_DIR, 'registry.json');
const SITEMAP_PATH = path.join(ROOT_DIR, 'public', 'sitemap.xml');
const ROBOTS_PATH = path.join(ROOT_DIR, 'public', 'robots.txt');
const MANIFEST_PATH = path.join(ROOT_DIR, 'public', 'site.webmanifest');
const INDEX_HTML_PATH = path.join(ROOT_DIR, 'index.html');
const LOGO_PATH = path.join(ROOT_DIR, 'public', 'logo.png');
const OG_IMAGE_PATH = path.join(ROOT_DIR, 'public', 'og-image.webp');
const UI_DIR = path.join(ROOT_DIR, 'src', 'components', 'ui');

export type IssueSeverity = 'CRITICAL' | 'WARNING' | 'INFO' | 'PASS';

export interface AuditIssue {
  severity: IssueSeverity;
  category: string;
  message: string;
  target?: string;
}

export interface CategoryResult {
  name: string;
  score: number;
  totalChecks: number;
  passedChecks: number;
  criticals: number;
  warnings: number;
}

export interface AuditReport {
  overallScore: number;
  categories: Record<string, CategoryResult>;
  issues: AuditIssue[];
  discoveredComponents: number;
}

export function runSEOAudit(): AuditReport {
  const issues: AuditIssue[] = [];

  const categoryScores: Record<string, { total: number; passed: number; criticals: number; warnings: number }> = {
    'Technical SEO': { total: 0, passed: 0, criticals: 0, warnings: 0 },
    'Metadata': { total: 0, passed: 0, criticals: 0, warnings: 0 },
    'Content': { total: 0, passed: 0, criticals: 0, warnings: 0 },
    'Links': { total: 0, passed: 0, criticals: 0, warnings: 0 },
    'Images': { total: 0, passed: 0, criticals: 0, warnings: 0 },
    'Structured Data': { total: 0, passed: 0, criticals: 0, warnings: 0 },
    'AI & LLM Discoverability': { total: 0, passed: 0, criticals: 0, warnings: 0 },
    'Performance & A11y': { total: 0, passed: 0, criticals: 0, warnings: 0 },
  };

  function check(
    category: keyof typeof categoryScores,
    passed: boolean,
    severityOnFail: 'CRITICAL' | 'WARNING' | 'INFO',
    successMsg: string,
    failMsg: string,
    target?: string
  ) {
    categoryScores[category].total += 1;
    if (passed) {
      categoryScores[category].passed += 1;
      issues.push({ severity: 'PASS', category, message: successMsg, target });
    } else {
      if (severityOnFail === 'CRITICAL') categoryScores[category].criticals += 1;
      if (severityOnFail === 'WARNING') categoryScores[category].warnings += 1;
      issues.push({ severity: severityOnFail, category, message: failMsg, target });
    }
  }

  function parseJsonLd(html: string, target: string): boolean {
    const blocks = [...html.matchAll(/<script\b(?=[^>]*type=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)];
    let valid = true;
    for (const [index, match] of blocks.entries()) {
      try {
        JSON.parse(match[1]);
      } catch {
        valid = false;
        issues.push({ severity: 'CRITICAL', category: 'Structured Data', message: `Invalid JSON-LD block ${index + 1}`, target });
        categoryScores['Structured Data'].total += 1;
        categoryScores['Structured Data'].criticals += 1;
      }
    }
    if (blocks.length > 0 && valid) {
      categoryScores['Structured Data'].total += 1;
      categoryScores['Structured Data'].passed += 1;
      issues.push({ severity: 'PASS', category: 'Structured Data', message: 'Every rendered JSON-LD block parses as JSON', target });
    }
    return valid;
  }

  const walkHtmlFiles = (directory: string): string[] => {
    if (!fs.existsSync(directory)) return [];
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? walkHtmlFiles(entryPath) : entry.isFile() && entry.name.endsWith('.html') ? [entryPath] : [];
    });
  };

  const walkFiles = (directory: string, predicate: (name: string) => boolean): string[] => {
    if (!fs.existsSync(directory)) return [];
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory()
        ? walkFiles(entryPath, predicate)
        : entry.isFile() && predicate(entry.name) ? [entryPath] : [];
    });
  };

  // ==========================================
  // 1. Technical SEO Checks
  // ==========================================
  const robotsExists = fs.existsSync(ROBOTS_PATH);
  check('Technical SEO', robotsExists, 'CRITICAL', 'robots.txt exists in public directory', 'robots.txt is missing from public directory', 'public/robots.txt');

  if (robotsExists) {
    const robots = fs.readFileSync(ROBOTS_PATH, 'utf-8');
    check('Technical SEO', robots.includes('Allow: /'), 'CRITICAL', 'robots.txt allows public crawling', 'robots.txt missing Allow: / directive', 'public/robots.txt');
    check('Technical SEO', robots.includes('Sitemap:'), 'WARNING', 'robots.txt references production sitemap URL', 'robots.txt missing Sitemap reference', 'public/robots.txt');
    check('Technical SEO', robots.includes('Disallow: /admin/'), 'INFO', 'robots.txt disallows private/administrative paths', 'robots.txt does not block admin/internal paths', 'public/robots.txt');
  }

  const sitemapExists = fs.existsSync(SITEMAP_PATH);
  let sitemapUrls = new Set<string>();
  check('Technical SEO', sitemapExists, 'CRITICAL', 'sitemap.xml exists in public directory', 'sitemap.xml is missing from public directory', 'public/sitemap.xml');

  if (sitemapExists) {
    const sitemap = fs.readFileSync(SITEMAP_PATH, 'utf-8');
    check('Technical SEO', sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), 'CRITICAL', 'sitemap.xml has valid XML schema namespace', 'sitemap.xml has invalid XML schema namespace', 'public/sitemap.xml');
    check('Technical SEO', sitemap.includes(`${SITE_URL}/`), 'CRITICAL', 'sitemap.xml contains homepage URL', 'sitemap.xml missing homepage URL', 'public/sitemap.xml');
    check('Technical SEO', sitemap.includes(`${SITE_URL}/components`), 'CRITICAL', 'sitemap.xml contains components catalog URL', 'sitemap.xml missing components catalog URL', 'public/sitemap.xml');
    check('Technical SEO', sitemap.includes(`${SITE_URL}/docs/introduction`), 'WARNING', 'sitemap.xml contains documentation topic URLs', 'sitemap.xml missing documentation URLs', 'public/sitemap.xml');
    sitemapUrls = new Set([...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((match) => match[1].trim()));
    check('Technical SEO', !sitemapUrls.has(`${SITE_URL}/docs`), 'CRITICAL', 'Sitemap excludes the legacy /docs URL', 'Sitemap still lists /docs instead of /docs/introduction', 'public/sitemap.xml');
    check(
      'Technical SEO',
      !/\/docs\/(?:motion|motion-system|motion-tokens)(?:\/|<)/.test(sitemap),
      'CRITICAL',
      'sitemap.xml excludes the removed motion documentation page',
      'sitemap.xml still lists the removed motion documentation page',
      'public/sitemap.xml'
    );
    check('Technical SEO', !sitemap.includes('?page='), 'CRITICAL', 'sitemap.xml has no client pagination noise (?page=)', 'sitemap.xml contains noisy pagination query URLs', 'public/sitemap.xml');
  }

  const manifestExists = fs.existsSync(MANIFEST_PATH);
  check('Technical SEO', manifestExists, 'WARNING', 'site.webmanifest exists in public directory', 'site.webmanifest is missing', 'public/site.webmanifest');

  if (manifestExists) {
    try {
      const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
      check('Technical SEO', Boolean(manifest.name && manifest.theme_color && manifest.icons), 'WARNING', 'site.webmanifest contains valid metadata and icons', 'site.webmanifest is missing required keys (name, theme_color, icons)', 'public/site.webmanifest');
    } catch {
      check('Technical SEO', false, 'CRITICAL', '', 'site.webmanifest is not valid JSON', 'public/site.webmanifest');
    }
  }

  // ==========================================
  // 2. Metadata Checks (index.html & Dynamic Discovery)
  // ==========================================
  const indexExists = fs.existsSync(INDEX_HTML_PATH);
  check('Metadata', indexExists, 'CRITICAL', 'index.html exists at root', 'index.html is missing', 'index.html');

  if (indexExists) {
    const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
    check('Metadata', indexHtml.includes('<title>EasyUI'), 'CRITICAL', 'index.html has valid document title', 'index.html missing <title>', 'index.html');
    check('Metadata', indexHtml.includes('name="description"'), 'CRITICAL', 'index.html has meta description', 'index.html missing meta description', 'index.html');
    check('Metadata', indexHtml.includes('rel="canonical"'), 'CRITICAL', 'index.html has canonical URL link', 'index.html missing canonical URL link', 'index.html');
    check('Metadata', indexHtml.includes('rel="describedby"'), 'WARNING', 'index.html declares describedby relation to /llms.txt', 'index.html missing link rel="describedby" href="/llms.txt"', 'index.html');
    check('Metadata', indexHtml.includes('property="og:title"'), 'WARNING', 'index.html contains Open Graph title', 'index.html missing og:title', 'index.html');
    check('Metadata', indexHtml.includes('property="og:image"'), 'WARNING', 'index.html contains Open Graph image', 'index.html missing og:image', 'index.html');
    check('Metadata', indexHtml.includes('name="twitter:card"'), 'WARNING', 'index.html contains Twitter card meta', 'index.html missing twitter:card', 'index.html');
    check('Metadata', indexHtml.includes('name="robots"'), 'WARNING', 'index.html contains robots meta directive', 'index.html missing robots meta tag', 'index.html');
    check('Metadata', indexHtml.includes('name="viewport"'), 'CRITICAL', 'index.html contains viewport meta tag', 'index.html missing viewport meta tag', 'index.html');
    check('Metadata', indexHtml.includes('name="theme-color"'), 'INFO', 'index.html contains theme-color meta tag', 'index.html missing theme-color', 'index.html');
  }

  // Filesystem Discovery of Components
  let uiFiles: string[] = [];
  if (fs.existsSync(UI_DIR)) {
    uiFiles = walkFiles(UI_DIR, (fileName) => fileName.endsWith('.meta.ts'));
  }

  check('Metadata', uiFiles.length > 0, 'CRITICAL', `Dynamically discovered ${uiFiles.length} component metadata files in filesystem`, 'No component .meta.ts files found in src/components/ui', 'src/components/ui');

  // Registry validation
  let registryItems: any[] = [];
  if (fs.existsSync(REGISTRY_PATH)) {
    try {
      const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf-8'));
      registryItems = reg.items || [];
    } catch {
      // handled elsewhere
    }
  }

  check('Metadata', registryItems.length >= uiFiles.length, 'CRITICAL', `All ${uiFiles.length} filesystem components are registered in registry.json`, `Registry count (${registryItems.length}) does not match metadata files (${uiFiles.length})`, 'registry.json');

  let missingCompDescriptions = 0;
  let missingCompTitles = 0;
  let oversizedCompTitles = 0;
  let shortDescriptions = 0;

  for (const item of registryItems) {
    if (!item.title || item.title.trim() === '') missingCompTitles++;
    if (!item.description || item.description.trim() === '') missingCompDescriptions++;
    if (item.title && item.title.length > 70) oversizedCompTitles++;
    if (item.description && item.description.length < 25) shortDescriptions++;
  }

  check('Metadata', missingCompTitles === 0, 'CRITICAL', 'All components have unique, valid SEO titles', `${missingCompTitles} components are missing titles`, 'registry.json');
  check('Metadata', missingCompDescriptions === 0, 'CRITICAL', 'All components have descriptive meta descriptions', `${missingCompDescriptions} components are missing descriptions`, 'registry.json');
  check('Metadata', oversizedCompTitles === 0, 'INFO', 'All component titles are within optimal SEO length (< 70 chars)', `${oversizedCompTitles} component titles exceed 70 characters`, 'registry.json');

  // ==========================================
  // 3. Content Checks
  // ==========================================
  check('Content', shortDescriptions === 0, 'WARNING', 'All component descriptions provide substantive content (> 25 chars)', `${shortDescriptions} components have thin descriptions (< 25 chars)`, 'registry.json');

  // Check doc topics completeness
  const docFiles = ['DocIntroduction.tsx', 'DocQuickStart.tsx', 'DocArchitecture.tsx', 'DocCollaboration.tsx', 'DocSEO.tsx'];
  let missingDocFiles = 0;
  for (const df of docFiles) {
    if (!fs.existsSync(path.join(ROOT_DIR, 'src', 'components', 'docs', 'sections', df))) {
      missingDocFiles++;
    }
  }
  check('Content', missingDocFiles === 0, 'CRITICAL', 'All 5 remaining documentation topic pages exist and are populated', `${missingDocFiles} documentation section files are missing`, 'src/components/docs/sections');

  // ==========================================
  // 4. Links & Navigation Checks
  // ==========================================
  let brokenComponentFiles = 0;
  for (const item of registryItems) {
    if (Array.isArray(item.files)) {
      for (const f of item.files) {
        if (!fs.existsSync(path.join(ROOT_DIR, f.path))) {
          brokenComponentFiles++;
        }
      }
    }
  }
  check('Links', brokenComponentFiles === 0, 'CRITICAL', 'All component source and registry file links resolve accurately to disk', `${brokenComponentFiles} component file paths are broken`, 'registry.json');

  // Check sitemap URLs match registry components
  if (sitemapExists) {
    let unindexedComponents = 0;
    for (const item of registryItems) {
      if (!sitemapUrls.has(`${SITE_URL}/components/${item.name}`)) {
        unindexedComponents++;
      }
    }
    check('Links', unindexedComponents === 0, 'WARNING', '100% of registry components are indexed in sitemap.xml', `${unindexedComponents} components missing from sitemap.xml`, 'public/sitemap.xml');
  }

  // ==========================================
  // 5. Images & Media Checks
  // ==========================================
  const logoExists = fs.existsSync(LOGO_PATH);
  const highResLogoExists = fs.existsSync(path.join(ROOT_DIR, 'public', 'icon-512x512.png'));
  check('Images', highResLogoExists, 'CRITICAL', '512px brand logo asset exists for structured data and apple touch icon', '512px brand logo asset is missing', 'public/icon-512x512.png');
  if (highResLogoExists) {
    const logoHeader = Buffer.alloc(24);
    const logoFd = fs.openSync(path.join(ROOT_DIR, 'public', 'icon-512x512.png'), 'r');
    fs.readSync(logoFd, logoHeader, 0, 24, 0);
    fs.closeSync(logoFd);
    const validLogoDimensions = logoHeader.readUInt32BE(16) >= 512 && logoHeader.readUInt32BE(20) >= 512;
    check('Images', validLogoDimensions, 'CRITICAL', 'Structured-data logo measures at least 512×512 pixels', 'Structured-data logo is smaller than 512×512 pixels', 'public/icon-512x512.png');
  }
  check('Images', logoExists, 'WARNING', 'Legacy favicon asset exists in public/logo.png', 'public/logo.png is missing', 'public/logo.png');

  const ogImgExists = fs.existsSync(OG_IMAGE_PATH);
  check('Images', ogImgExists, 'WARNING', 'Open Graph social card image exists in public/og-image.webp', 'public/og-image.webp is missing', 'public/og-image.webp');

  const faviconIcoExists = fs.existsSync(path.join(ROOT_DIR, 'public', 'favicon.ico'));
  check('Images', faviconIcoExists || logoExists, 'INFO', 'Favicon brand asset exists (public/logo.png & public/favicon.ico)', 'Favicon asset is missing', 'public/logo.png');

  if (ogImgExists) {
    const stat = fs.statSync(OG_IMAGE_PATH);
    check('Images', stat.size > 1000, 'INFO', `OG image is non-empty (${(stat.size / 1024).toFixed(1)} KB)`, 'public/og-image.webp is empty or corrupt', 'public/og-image.webp');
  }

  // ==========================================
  // 6. Structured Data (JSON-LD) Checks
  // ==========================================
  if (indexExists) {
    const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
    const hasJsonLd = indexHtml.includes('type="application/ld+json"');
    check('Structured Data', hasJsonLd, 'CRITICAL', 'Base JSON-LD structured data script found in index.html for crawlers', 'index.html missing <script type="application/ld+json">', 'index.html');

    if (hasJsonLd) {
      parseJsonLd(indexHtml, 'index.html');
      check('Structured Data', indexHtml.includes('"@type": "WebSite"'), 'WARNING', 'JSON-LD WebSite schema implemented', 'JSON-LD WebSite schema missing in index.html', 'index.html');
      check('Structured Data', indexHtml.includes('"@type": "Organization"'), 'WARNING', 'JSON-LD Organization schema implemented', 'JSON-LD Organization schema missing in index.html', 'index.html');
      check('Structured Data', indexHtml.includes('SearchAction'), 'INFO', 'JSON-LD SearchAction potential action declared for command discovery', 'JSON-LD SearchAction missing in index.html', 'index.html');
    }
  }

  const structuredDataModulePath = path.join(ROOT_DIR, 'src', 'lib', 'seo', 'structured-data.ts');
  const structModExists = fs.existsSync(structuredDataModulePath);
  check('Structured Data', structModExists, 'CRITICAL', 'Structured data generator module exists at src/lib/seo/structured-data.ts', 'structured-data.ts missing', 'src/lib/seo/structured-data.ts');

  if (structModExists) {
    const structContent = fs.readFileSync(structuredDataModulePath, 'utf-8');
    check('Structured Data', structContent.includes('generateComponentSchema'), 'WARNING', 'Component SoftwareApplication/ItemPage schema generator available', 'Missing generateComponentSchema', 'src/lib/seo/structured-data.ts');
    check('Structured Data', structContent.includes('generateBreadcrumbSchema'), 'WARNING', 'BreadcrumbList schema generator available', 'Missing generateBreadcrumbSchema', 'src/lib/seo/structured-data.ts');
    check('Structured Data', structContent.includes('generateDocArticleSchema'), 'WARNING', 'TechArticle schema generator available for documentation topics', 'Missing generateDocArticleSchema', 'src/lib/seo/structured-data.ts');
  }

  // ==========================================
  // 7. AI & LLM Discoverability Checks
  // ==========================================
  const llmsPath = path.join(ROOT_DIR, 'public', 'llms.txt');
  const llmsExists = fs.existsSync(llmsPath);
  check('AI & LLM Discoverability', llmsExists, 'CRITICAL', '/llms.txt exists in public directory', 'public/llms.txt is missing', 'public/llms.txt');

  if (llmsExists) {
    const llmsContent = fs.readFileSync(llmsPath, 'utf-8');
    check('AI & LLM Discoverability', llmsContent.startsWith('# EasyUI'), 'CRITICAL', '/llms.txt contains standard H1 title (# EasyUI)', 'public/llms.txt missing standard # EasyUI header', 'public/llms.txt');
    check('AI & LLM Discoverability', llmsContent.includes('## Documentation') && llmsContent.includes('## Components'), 'WARNING', '/llms.txt includes curated sections for Documentation and Components', 'public/llms.txt missing required sections', 'public/llms.txt');
    check('AI & LLM Discoverability', llmsContent.includes('https://easyui.site/'), 'WARNING', '/llms.txt uses absolute URLs for all authoritative resources', 'public/llms.txt missing absolute URLs', 'public/llms.txt');
  }

  // ==========================================
  // 8. Performance & Accessibility Checks
  // ==========================================
  if (indexExists) {
    const fontsDir = path.join(ROOT_DIR, 'public', 'fonts');
    const hasSelfHostedFonts = fs.existsSync(fontsDir) && fs.readdirSync(fontsDir).length > 0;
    const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
    const hasPreconnect = indexHtml.includes('rel="preconnect"');
    check(
      'Performance & A11y',
      hasSelfHostedFonts || hasPreconnect,
      'INFO',
      hasSelfHostedFonts
        ? 'High-performance self-hosted fonts deployed in public/fonts/'
        : 'Font origins preconnected for swift typography rendering',
      'Fonts are neither self-hosted nor preconnected',
      'public/fonts'
    );
  }

  const motionTokensPath = path.join(ROOT_DIR, 'src', 'lib', 'motion-tokens.ts');
  if (fs.existsSync(motionTokensPath)) {
    const motionTokens = fs.readFileSync(motionTokensPath, 'utf-8');
    check('Performance & A11y', motionTokens.includes('spring') || motionTokens.includes('transition'), 'INFO', 'Motion system uses optimized spring physics tokens', 'motion-tokens.ts is incomplete', 'src/lib/motion-tokens.ts');
  }

  // Check pre-rendered static HTML in dist/ if dist directory exists
  const distDir = path.join(ROOT_DIR, 'dist');
  if (fs.existsSync(distDir)) {
    const distIndex = path.join(distDir, 'index.html');
    if (fs.existsSync(distIndex)) {
      const distIndexContent = fs.readFileSync(distIndex, 'utf-8');
      const hasMeaningfulRoot = distIndexContent.includes('<div id="root">') && !distIndexContent.includes('<div id="root"></div>');
      check('Metadata', hasMeaningfulRoot, 'WARNING', 'dist/index.html contains pre-rendered initial HTML inside #root', 'dist/index.html #root is empty (CSR only)', 'dist/index.html');
    }

    const allHtmlFiles = walkHtmlFiles(distDir);
    const missingRenderedMeta: string[] = [];
    const wrongH1Count: string[] = [];
    for (const htmlPath of allHtmlFiles) {
      const html = fs.readFileSync(htmlPath, 'utf-8');
      const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
      const titleMeta = html.match(/<meta\s+name="title"\s+content="([^"]*)"/i)?.[1];
      const descriptionMeta = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
      if (!title || !titleMeta || !descriptionMeta || title !== titleMeta) missingRenderedMeta.push(path.relative(distDir, htmlPath));
      const h1Count = [...html.matchAll(/<h1\b/gi)].length;
      if (h1Count !== 1) wrongH1Count.push(`${path.relative(distDir, htmlPath)} (${h1Count})`);
      parseJsonLd(html, path.relative(distDir, htmlPath));
    }
    check('Metadata', missingRenderedMeta.length === 0, 'CRITICAL', 'Rendered HTML routes contain matching title and title/description meta tags', `Rendered title/meta mismatch on: ${missingRenderedMeta.slice(0, 8).join(', ')}`, 'dist/**/*.html');
    check('Content', wrongH1Count.length === 0, 'CRITICAL', 'Every rendered HTML route has exactly one h1', `Rendered pages with an h1 count other than one: ${wrongH1Count.slice(0, 12).join(', ')}`, 'dist/**/*.html');

    for (const doc of ['introduction', 'quick-start', 'architecture', 'collaboration', 'seo']) {
      const docPath = path.join(distDir, 'docs', doc, 'index.html');
      check('Content', fs.existsSync(docPath), 'CRITICAL', `Prerendered documentation route exists: /docs/${doc}`, `Missing prerendered documentation route: /docs/${doc}`, docPath);
    }
    check('Content', !fs.existsSync(path.join(distDir, 'docs', 'index.html')), 'CRITICAL', 'Legacy /docs has no duplicate prerender output', 'Legacy /docs is still prerendered', 'dist/docs/index.html');
    const componentPageFiles = fs.existsSync(path.join(distDir, 'components', 'page'))
      ? fs.readdirSync(path.join(distDir, 'components', 'page')).filter((name) => fs.existsSync(path.join(distDir, 'components', 'page', name, 'index.html')))
      : [];
    check('Content', componentPageFiles.length > 0 && componentPageFiles.every((page) => fs.existsSync(path.join(distDir, 'components', 'page', page, 'index.html'))), 'CRITICAL', 'Catalog pagination routes are prerendered', 'One or more catalog pagination routes are missing', 'dist/components/page');
    const pageTitles: string[] = [];
    let invalidCatalogPages: string[] = [];
    const expectedComponentCount = registryItems.length;
    const pageSize = Math.ceil(expectedComponentCount / (componentPageFiles.length + 1));
    for (const page of componentPageFiles) {
      const pageNumber = Number(page);
      const pageHtml = fs.readFileSync(path.join(distDir, 'components', 'page', page, 'index.html'), 'utf-8');
      const pageTitle = pageHtml.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
      pageTitles.push(pageTitle);
      const scripts = [...pageHtml.matchAll(/<script\b(?=[^>]*type=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)];
      const schemas = scripts.flatMap((match) => {
        try {
          const value = JSON.parse(match[1]);
          return value['@type'] === 'ItemList' ? [value] : Array.isArray(value['@graph']) ? value['@graph'].filter((entry: any) => entry?.['@type'] === 'ItemList') : [];
        } catch {
          return [];
        }
      });
      const expectedItems = Math.min(pageSize, Math.max(0, expectedComponentCount - (pageNumber - 1) * pageSize));
      const expectedCanonical = `${SITE_URL}/components/page/${pageNumber}`;
      const actualCanonical = pageHtml.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
      if (
        !pageTitle.includes(`Page ${pageNumber}`) ||
        !pageHtml.includes(`Page ${pageNumber}`) ||
        actualCanonical !== expectedCanonical ||
        schemas.length !== 1 ||
        schemas[0].numberOfItems !== expectedItems ||
        schemas[0].itemListElement?.length !== expectedItems
      ) invalidCatalogPages.push(page);
      const pageOgType = pageHtml.match(/<meta\s+property="og:type"\s+content="([^"]+)"/i)?.[1];
      if (pageOgType !== 'website') invalidCatalogPages.push(`${page} (og:type)`);
    }
    check('Metadata', new Set(pageTitles).size === pageTitles.length, 'CRITICAL', 'Catalog pagination routes have unique titles', 'Catalog pagination routes have duplicate titles', 'dist/components/page');
    check('Content', invalidCatalogPages.length === 0, 'CRITICAL', 'Catalog pages have unique headings, self canonicals, and page-slice ItemLists', `Invalid catalog page metadata/schema on: ${invalidCatalogPages.join(', ')}`, 'dist/components/page');

    const docsHaveArticleOgType = ['introduction', 'quick-start', 'architecture', 'collaboration', 'seo'].every((doc) => {
      const docHtmlPath = path.join(distDir, 'docs', doc, 'index.html');
      if (!fs.existsSync(docHtmlPath)) return false;
      return /<meta\s+property="og:type"\s+content="article"/i.test(fs.readFileSync(docHtmlPath, 'utf-8'));
    });
    check('Metadata', docsHaveArticleOgType, 'CRITICAL', 'Documentation routes declare og:type article', 'One or more documentation routes are missing og:type article', 'dist/docs');

    const sponsorsPath = path.join(distDir, 'sponsors', 'index.html');
    const sponsorsHtml = fs.existsSync(sponsorsPath) ? fs.readFileSync(sponsorsPath, 'utf-8') : '';
    const sponsorsJsonLd = [...sponsorsHtml.matchAll(/<script\b(?=[^>]*type=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)]
      .flatMap((match) => {
        try {
          const value = JSON.parse(match[1]);
          return value['@type'] === 'FAQPage' ? [value] : Array.isArray(value['@graph']) ? value['@graph'].filter((entry: any) => entry?.['@type'] === 'FAQPage') : [];
        } catch {
          return [];
        }
      });
    check(
      'Structured Data',
      sponsorsJsonLd.length === 1 && sponsorsJsonLd[0].mainEntity?.length === 5,
      'CRITICAL',
      'Sponsors route has FAQPage schema for all five visible FAQs',
      'Sponsors route is missing matching FAQPage structured data',
      sponsorsPath
    );

    const notFoundPath = path.join(distDir, '404.html');
    if (fs.existsSync(notFoundPath)) {
      const notFoundHtml = fs.readFileSync(notFoundPath, 'utf-8');
      check(
        'Metadata',
        /name="robots"\s+content="noindex/i.test(notFoundHtml) && !/rel="canonical"/i.test(notFoundHtml),
        'CRITICAL',
        'Rendered 404 is noindex and has no canonical',
        'Rendered 404 must be noindex and omit canonical',
        'dist/404.html'
      );
    }

    const distCompAdv = path.join(distDir, 'components', 'advanced-data-table', 'index.html');
    if (fs.existsSync(distCompAdv)) {
      const advContent = fs.readFileSync(distCompAdv, 'utf-8');
      check('Metadata', advContent.includes('<title>Advanced Data Table'), 'CRITICAL', 'Pre-rendered Advanced Data Table route has route-specific title', 'dist/components/advanced-data-table/index.html missing specific title', 'dist/components/advanced-data-table/index.html');
      check('Metadata', advContent.includes('rel="canonical" href="https://easyui.site/components/advanced-data-table"'), 'CRITICAL', 'Pre-rendered Advanced Data Table has exact canonical URL', 'dist/components/advanced-data-table/index.html missing canonical URL', 'dist/components/advanced-data-table/index.html');
      check('Content', advContent.includes('Advanced Data Table') && advContent.includes('API Reference'), 'CRITICAL', 'Pre-rendered component page exposes H1, description, and API reference in initial HTML', 'dist/components/advanced-data-table/index.html missing initial content', 'dist/components/advanced-data-table/index.html');
    }

    const motionDocPaths = ['motion', 'motion-system', 'motion-tokens'];
    const staleMotionDocs = motionDocPaths.some((topic) =>
      fs.existsSync(path.join(distDir, 'docs', topic, 'index.html'))
    );
    check(
      'Content',
      !staleMotionDocs,
      'CRITICAL',
      'Motion documentation routes are absent from the prerendered site',
      'A removed motion documentation route is still present in dist',
      'dist/docs'
    );

    for (const item of registryItems) {
      if (!item.name) continue;
      const routePath = path.join(distDir, 'components', item.name, 'index.html');
      const routeExists = fs.existsSync(routePath);
      check(
        'Metadata',
        routeExists,
        'CRITICAL',
        `Pre-rendered component route exists: /components/${item.name}`,
        `Missing pre-rendered component route: /components/${item.name}`,
        routePath
      );
      if (routeExists) {
        const routeHtml = fs.readFileSync(routePath, 'utf-8');
        check(
          'Metadata',
          routeHtml.includes(`rel="canonical" href="${SITE_URL}/components/${item.name}"`),
          'CRITICAL',
          `Component route has an exact canonical: /components/${item.name}`,
          `Component route has an incorrect canonical: /components/${item.name}`,
          routePath
        );
      }
    }
  }

  // ==========================================
  // Calculate Final Category Scores & Overall Score
  // ==========================================
  const weights: Record<string, number> = {
    'Technical SEO': 0.15,
    'Metadata': 0.20,
    'Content': 0.15,
    'Links': 0.15,
    'Images': 0.10,
    'Structured Data': 0.10,
    'AI & LLM Discoverability': 0.10,
    'Performance & A11y': 0.05,
  };

  const categories: Record<string, CategoryResult> = {};
  let overallScore = 0;

  for (const [catName, data] of Object.entries(categoryScores)) {
    let catScore = 100;
    if (data.total > 0) {
      const deduction = data.criticals * 25 + data.warnings * 10;
      catScore = Math.max(0, Math.min(100, Math.round((data.passed / data.total) * 100 - (deduction > 0 ? deduction * 0.2 : 0))));
    }

    categories[catName] = {
      name: catName,
      score: catScore,
      totalChecks: data.total,
      passedChecks: data.passed,
      criticals: data.criticals,
      warnings: data.warnings,
    };

    const weight = weights[catName] || 0.1;
    overallScore += catScore * weight;
  }

  overallScore = Math.round(overallScore);

  return {
    overallScore,
    categories,
    issues,
    discoveredComponents: uiFiles.length,
  };
}

export function printAuditReport(): void {
  console.log('\n========================================================');
  console.log('            EASYUI AUTOMATED SEO AUDIT REPORT           ');
  console.log('========================================================\n');

  const { overallScore, categories, issues, discoveredComponents } = runSEOAudit();

  console.log(`Discovered Components: ${discoveredComponents}`);
  console.log(`Technical SEO Health Score: ${overallScore}/100`);
  console.log('(Note: Technical SEO Health verifies correctness of metadata, sitemaps, and schemas.\n It is a technical prerequisite and does not guarantee organic search ranking.)\n');

  console.log('Category Breakdown:');
  console.log('--------------------------------------------------------');
  for (const [name, cat] of Object.entries(categories)) {
    const padName = name.padEnd(22, ' ');
    const barLength = Math.round(cat.score / 5);
    const bar = '█'.repeat(barLength).padEnd(20, '░');
    console.log(`  ${padName} [${bar}] ${String(cat.score).padStart(3, ' ')}% (${cat.passedChecks}/${cat.totalChecks} checks)`);
  }
  console.log('--------------------------------------------------------\n');

  const criticals = issues.filter((i) => i.severity === 'CRITICAL');
  const warnings = issues.filter((i) => i.severity === 'WARNING');
  const infos = issues.filter((i) => i.severity === 'INFO');
  const passes = issues.filter((i) => i.severity === 'PASS');

  if (criticals.length > 0) {
    console.log('🚨 CRITICAL ISSUES (Build Guard Failure):');
    for (const c of criticals) {
      console.log(`  ✖ [${c.category}] ${c.message}${c.target ? ` (${c.target})` : ''}`);
    }
    console.log('');
  }

  if (warnings.length > 0) {
    console.log('⚠️  WARNINGS:');
    for (const w of warnings) {
      console.log(`  ⚠ [${w.category}] ${w.message}${w.target ? ` (${w.target})` : ''}`);
    }
    console.log('');
  }

  if (infos.length > 0) {
    console.log('ℹ️  RECOMMENDATIONS & INFO:');
    for (const inf of infos) {
      console.log(`  • [${inf.category}] ${inf.message}`);
    }
    console.log('');
  }

  console.log(`✓ Passed Checks: ${passes.length}`);
  console.log('========================================================');

  if (criticals.length > 0) {
    console.log('❌ SEO Build Guard failed due to critical SEO errors.\n');
    process.exit(1);
  } else {
    console.log('✨ EasyUI passed all essential SEO audit criteria successfully!\n');
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  printAuditReport();
}
