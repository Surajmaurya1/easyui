import fs from 'fs';
import { promises as fsPromises } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import React from 'react';
(globalThis as any).React = React;
import { renderToString } from 'react-dom/server';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../src/lib/theme/useTheme';
import {
  App,
  type AppProps,
  SpotlightSearch,
  AllComponentsPage,
  DocsPage,
  ComponentDetailPage,
  SponsorsPage,
  SponsorSuccessPage,
  SkillPage,
} from '../src/App';
import { preloadComponentDemo } from '../src/components/docs/ComponentDetailPage';
import { CATALOG_INDEX } from '../src/components/registry/catalog-index';
import { preloadComponentMeta } from '../src/components/registry/component-details';
import { preloadDocTopic } from '../src/components/docs/doc-topic-sections';
import { ITEMS_PER_PAGE } from '../src/lib/components';
import { SEO_CONFIG } from '../src/lib/seo/config';
import {
  getCanonicalUrl,
  getComponentSEO,
  getDocTopicSEO,
  getSkillPageSEO,
  getSponsorSuccessSEO,
  getSponsorsPageSEO,
} from '../src/lib/seo/helpers';
import {
  generateWebSiteSchema,
  generateOrganizationSchema,
  generateComponentSchema,
  generateDocArticleSchema,
  generateComponentCatalogSchema,
  generateBreadcrumbSchema,
  generateSponsorsFAQSchema,
} from '../src/lib/seo/structured-data';
import { getSortedComponents, getPaginatedComponents } from '../src/lib/components';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

interface RouteToPrerender {
  path: string;
  outputPath: string;
  title: string;
  description: string;
  canonical: string;
  ogType?: string;
  ogImageAlt?: string;
  keywords?: string[];
  noindex?: boolean;
  structuredData?: Record<string, any> | Array<Record<string, any>>;
  element: React.ReactElement;
}

function renderRouteElement(element: React.ReactElement): string {
  return renderToString(element);
}

async function runWithConcurrency<T>(items: T[], limit: number, task: (item: T) => Promise<void>): Promise<void> {
  let nextIndex = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      await task(items[index]);
    }
  }));
}

async function mapWithConcurrency<T, R>(items: T[], limit: number, task: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  await runWithConcurrency(items.map((item, index) => ({ item, index })), limit, async ({ item, index }) => {
    results[index] = await task(item);
  });
  return results;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildHtml(
  template: string,
  route: RouteToPrerender,
  renderedContent: string
): string {
  let html = template;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  // Replace or inject meta name="title"
  if (html.includes('name="title"')) {
    html = html.replace(/<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i, `<meta name="title" content="${escapeHtml(route.title)}" />`);
  }

  // Replace or inject meta name="description"
  if (html.includes('name="description"')) {
    html = html.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escapeHtml(route.description)}" />`);
  }

  // Replace or inject canonical link
  if (html.includes('rel="canonical"')) {
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${route.canonical}" />`);
  }

  // Replace robots for pages that must stay out of search results.
  if (route.noindex) {
    const robotsTag = '<meta name="robots" content="noindex, nofollow" />';
    if (html.includes('name="robots"')) {
      html = html.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, robotsTag);
    } else {
      html = html.replace('</head>', `    ${robotsTag}\n  </head>`);
    }
  }

  // Replace or inject og:title
  if (html.includes('property="og:title"')) {
    html = html.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escapeHtml(route.title)}" />`);
  }

  // Replace or inject og:description
  if (html.includes('property="og:description"')) {
    html = html.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escapeHtml(route.description)}" />`);
  }

  // Replace or inject og:url
  if (html.includes('property="og:url"')) {
    html = html.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${route.canonical}" />`);
  }

  if (html.includes('property="og:type"')) {
    html = html.replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${route.ogType || 'website'}" />`);
  }
  if (html.includes('property="og:image:alt"')) {
    html = html.replace(/<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image:alt" content="${escapeHtml(route.ogImageAlt || route.title)}" />`);
  }
  if (html.includes('name="twitter:image:alt"')) {
    html = html.replace(/<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image:alt" content="${escapeHtml(route.ogImageAlt || route.title)}" />`);
  }

  // Replace or inject twitter:title
  if (html.includes('name="twitter:title"')) {
    html = html.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`);
  }

  // Replace or inject twitter:description
  if (html.includes('name="twitter:description"')) {
    html = html.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`);
  }

  // Replace or inject twitter:url
  if (html.includes('name="twitter:url"')) {
    html = html.replace(/<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:url" content="${route.canonical}" />`);
  }

  // Replace JSON-LD script tag
  if (route.structuredData) {
    const jsonLdString = JSON.stringify(route.structuredData, null, 2);
    const jsonLdTag = `<script id="easyui-seo-jsonld" type="application/ld+json">\n${jsonLdString}\n    </script>`;
    if (html.includes('id="easyui-seo-jsonld"')) {
      html = html.replace(/<script\s+id="easyui-seo-jsonld"[^>]*>[\s\S]*?<\/script>/i, jsonLdTag);
    } else {
      html = html.replace('</head>', `    ${jsonLdTag}\n  </head>`);
    }
  } else {
    html = html.replace(/\s*<script\s+id="easyui-seo-jsonld"[^>]*>[\s\S]*?<\/script>/i, '');
  }

  // React 19 hoists <link rel="preload"> resources to the start of renderToString.
  // Move hoisted resource links into <head>, keeping only the component DOM tree inside #root.
  let cleanRootContent = renderedContent;
  const hoistedLinks: string[] = [];
  cleanRootContent = cleanRootContent.replace(/<link\s+rel="preload"[^>]*\/?>/g, (m) => {
    hoistedLinks.push(m);
    return '';
  });

  if (hoistedLinks.length > 0) {
    const injectedLinks = hoistedLinks.join('\n    ');
    html = html.replace('</head>', `    ${injectedLinks}\n  </head>`);
  }

  // Inject pre-rendered React markup into #root
  html = html.replace('<div id="root"></div>', `<div id="root">${cleanRootContent}</div>`);

  return html;
}

export async function prerenderAllRoutes(): Promise<void> {
  console.log('\n========================================================');
  console.log('       EASYUI HYDRATION-SAFE STATIC PRE-RENDERER       ');
  console.log('========================================================\n');

  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`dist/index.html not found at ${TEMPLATE_PATH}. Run "vite build" first.`);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
  const routes: RouteToPrerender[] = [];

  console.log('Preloading route components and component demos for static HTML prerender...');
  const componentDetailsPromise = mapWithConcurrency(CATALOG_INDEX, 8, ({ id }) => preloadComponentMeta(id));
  await Promise.all([
    SpotlightSearch.preload(),
    AllComponentsPage.preload(),
    DocsPage.preload(),
    ComponentDetailPage.preload(),
    SponsorsPage.preload(),
    SponsorSuccessPage.preload(),
    SkillPage.preload(),
    componentDetailsPromise,
  ]);
  const componentDetails = (await componentDetailsPromise).filter((comp) => comp !== undefined);

  const makePrerenderElement = (routePath: string) =>
    React.createElement(
      MotionConfig,
      { reducedMotion: 'user' },
      React.createElement(
        ThemeProvider,
        { initialTheme: 'dark' },
        React.createElement<AppProps>(App as React.ComponentType<AppProps>, { initialPath: routePath })
      )
    );

  // 1. Homepage (/)
  const homeCanonical = getCanonicalUrl('/');
  const websiteSchema = generateWebSiteSchema();
  const orgSchema = generateOrganizationSchema();
  routes.push({
    path: '/',
    outputPath: path.join(DIST_DIR, 'index.html'),
    title: SEO_CONFIG.defaultTitle,
    description: SEO_CONFIG.defaultDescription,
    canonical: homeCanonical,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [websiteSchema, orgSchema],
    },
    element: makePrerenderElement('/'),
  });

  // 2. All Components Directory (/components)
  const componentsCanonical = getCanonicalUrl('components');
  const catalogSchema = generateComponentCatalogSchema(
    getPaginatedComponents(getSortedComponents(CATALOG_INDEX), 1, ITEMS_PER_PAGE).items,
    1
  );
  const catalogElement = makePrerenderElement('/components');

  routes.push({
    path: '/components',
    outputPath: path.join(DIST_DIR, 'components', 'index.html'),
    title: SEO_CONFIG.componentsTitle,
    description: SEO_CONFIG.componentsDescription,
    canonical: componentsCanonical,
    structuredData: catalogSchema,
    element: catalogElement,
  });


    // 3. Documentation Topics
    const docTopicIds = ['introduction', 'quick-start', 'architecture', 'collaboration', 'seo'];
    // Legacy documentation aliases are redirected in public/_redirects. Only
    // write the canonical /docs/:topic pages so duplicate HTML is never emitted.
    const docPaths = docTopicIds.map((topicId) => ({
      path: `/docs/${topicId}`,
      topicId,
    }));
    for (const { path: routePath, topicId } of docPaths) {
      const docSEO = getDocTopicSEO(topicId);
      routes.push({
        path: routePath,
        outputPath: path.join(DIST_DIR, ...routePath.split('/').filter(Boolean), 'index.html'),
        title: docSEO.title,
        description: docSEO.description,
        canonical: docSEO.canonical,
        structuredData: generateDocArticleSchema({
          id: topicId,
          title: docSEO.title,
          description: docSEO.description,
        }),
        ogType: docSEO.ogType,
        ogImageAlt: docSEO.ogImageAlt,
        element: makePrerenderElement(routePath),
      });
    }

    // 4. Sponsorship pages
    const sponsorsSEO = getSponsorsPageSEO();
    routes.push({
      path: '/sponsors',
      outputPath: path.join(DIST_DIR, 'sponsors', 'index.html'),
      title: sponsorsSEO.title,
      description: sponsorsSEO.description,
      canonical: sponsorsSEO.canonical,
      keywords: sponsorsSEO.keywords,
      ogType: sponsorsSEO.ogType,
      ogImageAlt: sponsorsSEO.ogImageAlt,
      structuredData: {
        '@context': 'https://schema.org',
        '@graph': [
          generateBreadcrumbSchema(sponsorsSEO.breadcrumbs || []),
          generateSponsorsFAQSchema(),
        ],
      },
      element: makePrerenderElement('/sponsors'),
    });

    const skillSEO = getSkillPageSEO();
    routes.push({
      path: '/skill',
      outputPath: path.join(DIST_DIR, 'skill', 'index.html'),
      title: skillSEO.title,
      description: skillSEO.description,
      canonical: skillSEO.canonical,
      keywords: skillSEO.keywords,
      ogType: skillSEO.ogType,
      ogImageAlt: skillSEO.ogImageAlt,
      structuredData: generateBreadcrumbSchema(skillSEO.breadcrumbs || []),
      element: makePrerenderElement('/skill'),
    });

    const sponsorSuccessSEO = getSponsorSuccessSEO();
    routes.push({
      path: '/sponsor/success',
      outputPath: path.join(DIST_DIR, 'sponsor', 'success', 'index.html'),
      title: sponsorSuccessSEO.title,
      description: sponsorSuccessSEO.description,
      canonical: sponsorSuccessSEO.canonical,
      noindex: true,
      ogType: sponsorSuccessSEO.ogType,
      ogImageAlt: sponsorSuccessSEO.ogImageAlt,
      structuredData: generateBreadcrumbSchema(sponsorSuccessSEO.breadcrumbs || []),
      element: makePrerenderElement('/sponsor/success'),
    });

    // Each catalog page gets one canonical directory output. Keeping the
    // pagination routes explicit prevents the server from serving page 1's
    // HTML for every page number.
    const totalComponentPages = Math.ceil(CATALOG_INDEX.length / ITEMS_PER_PAGE);
    for (let page = 2; page <= totalComponentPages; page++) {
      const routePath = `/components/page/${page}`;
      routes.push({
        path: routePath,
        outputPath: path.join(DIST_DIR, 'components', 'page', String(page), 'index.html'),
        title: `React UI Components (Page ${page}) — EasyUI Component Library`,
        description: `Browse components ${((page - 1) * ITEMS_PER_PAGE) + 1}–${Math.min(page * ITEMS_PER_PAGE, CATALOG_INDEX.length)} of ${CATALOG_INDEX.length} in the EasyUI React component library.`,
        canonical: getCanonicalUrl(`components/page/${page}`),
        structuredData: generateComponentCatalogSchema(
          getPaginatedComponents(getSortedComponents(CATALOG_INDEX), page, ITEMS_PER_PAGE).items,
          page
        ),
        element: makePrerenderElement(routePath),
      });
    }

    // 4. All Individual Components (details are preloaded by their canonical IDs)
    console.log(`Discovered ${componentDetails.length} components for static pre-rendering:`);
    for (const comp of componentDetails) {
      const compSEO = getComponentSEO(comp);
      const compSchema = generateComponentSchema(comp);
      const compElement = makePrerenderElement(`/components/${comp.id}`);

      // Directory format: /components/:id/index.html
      routes.push({
        path: `/components/${comp.id}`,
        outputPath: path.join(DIST_DIR, 'components', comp.id, 'index.html'),
        title: compSEO.title,
        description: compSEO.description,
        canonical: compSEO.canonical,
        structuredData: compSchema,
        element: compElement,
      });

    }

  // Resolve lazy previews and write canonical outputs concurrently. This avoids
  // serially repeating the same render work while preserving complete SSR HTML.
  await runWithConcurrency(routes, 8, async (r) => {
    const componentId = r.path.match(/^\/components\/([^/]+)$/)?.[1];
    if (componentId && componentId !== 'page') await preloadComponentDemo(componentId);
    const docTopic = r.path.match(/^\/docs\/([^/]+)$/)?.[1];
    if (docTopic) await preloadDocTopic(docTopic);
    const renderedHtml = await renderRouteElement(r.element);
    const finalHtml = buildHtml(template, r, renderedHtml);
    const dir = path.dirname(r.outputPath);
    await fsPromises.mkdir(dir, { recursive: true });
    await fsPromises.writeFile(r.outputPath, finalHtml, 'utf-8');
  });

  // Fail the build instead of publishing broken demos or local source paths.
  const componentRoutes = routes.filter(
    ({ path: routePath }) => routePath.startsWith('/components/') && !routePath.startsWith('/components/page/')
  );
  const loadingPreviewPattern = /Loading preview(?:…|\.\.\.)?/i;
  const localPathPattern = /(?:\b[A-Za-z]:[\\/]|\/(?:Users|home|workspace|tmp)\/[^\s"'<>]+)/;
  const invalidComponentPages: string[] = [];
  for (const route of componentRoutes) {
    const html = await fsPromises.readFile(route.outputPath, 'utf-8');
    if (loadingPreviewPattern.test(html) || localPathPattern.test(html) || html.includes('data-cstck=')) {
      invalidComponentPages.push(route.path);
    }
  }
  if (invalidComponentPages.length > 0) {
    throw new Error(
      `Component prerender validation failed for ${invalidComponentPages.length} page(s): ${invalidComponentPages.slice(0, 10).join(', ')}`
    );
  }
  const successCount = routes.length;

  console.log(`\n Successfully pre-rendered ${successCount} routes with complete static HTML:`);
  console.log(`  - 1 Homepage (/)`);
  console.log(`  - ${totalComponentPages} Components catalog pages (/components[/page/*])`);
  console.log(`  - ${docTopicIds.length} Documentation topics (/docs/*)`);
  console.log(`  - 1 Anti-Slop UI skill page (/skill)`);
  console.log(`  - 1 Sponsors page (/sponsors)`);
  console.log(`  - 1 Sponsor success page (/sponsor/success, noindex)`);
  console.log(`  - ${componentDetails.length} Component detail pages (/components/*)`);
  console.log('========================================================\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  prerenderAllRoutes().catch((err) => {
    console.error(`\n Pre-rendering failed:\n${err.message || err}`);
    process.exit(1);
  });
}
