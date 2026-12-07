import { SEO_CONFIG } from './config';
import type { ComponentCatalogIndex } from '../../types/component';

export interface PageSEOMeta {
  title: string;
  description: string;
  canonical: string;
  dropCanonical?: boolean;
  ogImageAlt?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  keywords?: string[];
  noindex?: boolean;
  breadcrumbs?: Array<{ name: string; item: string }>;
  structuredData?: Record<string, any> | Array<Record<string, any>>;
}

/**
 * Normalizes a URL path or hash route to a fully qualified, clean canonical URL.
 * Strips duplicate slashes, cleans search query variations, and respects site baseUrl.
 */
export function getCanonicalUrl(pathOrHash = ''): string {
  const base = SEO_CONFIG.siteUrl.replace(/\/+$/, '');
  
  if (!pathOrHash || pathOrHash === '/' || pathOrHash === '#') {
    return `${base}/`;
  }

  // Remove leading '#' or '/'
  let clean = pathOrHash.replace(/^[#/]+/, '');

  // If it has query parameters that are pagination only (e.g. components?page=2), normalize
  if (clean.includes('?')) {
    const [route, search] = clean.split('?');
    const params = new URLSearchParams(search);
    const page = params.get('page');
    if (page && page !== '1') {
      clean = `${route}?page=${page}`;
    } else {
      clean = route;
    }
  }

  // Return clean canonical URL without hash
  return `${base}/${clean}`;
}

/**
 * Formats a page title with the standardized EasyUI suffix.
 */
export function formatPageTitle(pageTitle?: string): string {
  if (!pageTitle || pageTitle === SEO_CONFIG.siteName) {
    return SEO_CONFIG.defaultTitle;
  }
  return SEO_CONFIG.titleTemplate.replace('%s', pageTitle);
}

/**
 * Documentation topic definitions and their specific SEO metadata.
 */
export const DOC_TOPICS_SEO: Record<string, { title: string; description: string; keywords: string[] }> = {
  introduction: {
    title: 'Introduction to EasyUI — Architecture & Philosophy',
    description: 'Discover EasyUI: a modern React component library crafted with Tailwind CSS, Framer Motion, and shadcn/ui principles for fluid, high-performance UI.',
    keywords: ['EasyUI introduction', 'React UI library', 'Framer Motion components', 'Tailwind CSS system', 'Modern web components'],
  },
  'quick-start': {
    title: 'Quick Start Guide — EasyUI',
    description: 'Get started with EasyUI in minutes. Learn how to install dependencies, copy components via CLI or registry, and integrate motion tokens into your project.',
    keywords: ['EasyUI installation', 'Quick start', 'CLI setup', 'React setup', 'Tailwind CSS config'],
  },
  architecture: {
    title: 'Architecture & Design Tokens — EasyUI',
    description: 'Deep dive into EasyUI design system architecture, monochrome color tokens, typography scales, elevation surfaces, and spring physics tokens.',
    keywords: ['Design tokens', 'EasyUI architecture', 'Spring physics', 'Monochrome design system', 'UI token specification'],
  },
  collaboration: {
    title: 'Collaboration & Contribution Guide — EasyUI',
    description: 'Learn how to build, test, document, and contribute new components to EasyUI using automated registry generation and design tokens.',
    keywords: ['Contribute to EasyUI', 'Component creation', 'Registry generator', 'UI development workflow'],
  },
  seo: {
    title: 'Automated SEO & Audit System — EasyUI',
    description: 'Explore EasyUI automated SEO engine: single source of truth metadata, dynamic sitemaps, canonicals, schema.org JSON-LD, and 44-point CLI health audit.',
    keywords: ['EasyUI SEO', 'Automated SEO', 'Schema.org JSON-LD', 'Dynamic Sitemap', 'SEO health audit', 'React SEO'],
  },
};

/**
 * Generates SEO metadata for any documentation topic.
 */
export function getDocTopicSEO(topicId = 'introduction'): PageSEOMeta {
  const topic = DOC_TOPICS_SEO[topicId] || DOC_TOPICS_SEO.introduction;
  const canonical = getCanonicalUrl(`docs/${topicId}`);

  return {
    title: topic.title,
    description: topic.description,
    canonical,
    ogTitle: topic.title,
    ogDescription: topic.description,
    ogType: 'article',
    keywords: [...topic.keywords, ...SEO_CONFIG.keywords],
    breadcrumbs: [
      { name: 'EasyUI', item: getCanonicalUrl('/') },
      { name: 'Documentation', item: getCanonicalUrl('docs/introduction') },
      { name: topic.title.split('—')[0].trim(), item: canonical },
    ],
  };
}

/**
 * Generates SEO metadata for the sponsorship page.
 */
export function getSponsorsPageSEO(): PageSEOMeta {
  const title = 'Sponsor EasyUI — Reach React Developers';
  const description =
    'Put your logo in front of developers actively browsing animated React components. One sponsor slot, one month, one-time payment.';
  const canonical = getCanonicalUrl('sponsors');

  return {
    title,
    description,
    canonical,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    keywords: [
      'sponsor EasyUI',
      'React component sponsorship',
      'developer audience',
      'open source sponsorship',
      ...SEO_CONFIG.keywords,
    ],
    breadcrumbs: [
      { name: 'EasyUI', item: getCanonicalUrl('/') },
      { name: 'Sponsors', item: canonical },
    ],
  };
}

/**
 * Generates metadata for the Anti-Slop UI skill page.
 */
export function getSkillPageSEO(): PageSEOMeta {
  const title = 'Anti-Slop UI — A Design Skill for AI Coding Agents | EasyUI';
  const description =
    'A design skill for AI coding agents that helps build interfaces with intention, consistency, and personality. Install Anti-Slop UI with the Skills CLI.';
  const canonical = getCanonicalUrl('skill');

  return {
    title,
    description,
    canonical,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    keywords: [
      'Anti-Slop UI',
      'AI coding agent skill',
      'design skill',
      'Claude Code skill',
      'Codex skill',
      'Cursor skill',
      ...SEO_CONFIG.keywords,
    ],
    breadcrumbs: [
      { name: 'EasyUI', item: getCanonicalUrl('/') },
      { name: 'Anti-Slop UI', item: canonical },
    ],
  };
}

/**
 * Generates metadata for the Dodo redirect target. This page is deliberately
 * excluded from search results.
 */
export function getSponsorSuccessSEO(): PageSEOMeta {
  const title = 'Thanks for sponsoring EasyUI';
  const description = 'One last step: send us your sponsor details.';
  const canonical = getCanonicalUrl('sponsor/success');

  return {
    title,
    description,
    canonical,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    noindex: true,
    breadcrumbs: [
      { name: 'EasyUI', item: getCanonicalUrl('/') },
      { name: 'Sponsor confirmation', item: canonical },
    ],
  };
}

function getComponentSEOTitle(componentName: string): string {
  const candidates = [
    `${componentName} React Component Library for Tailwind CSS | EasyUI`,
    `${componentName} React Component Library for Tailwind UI | EasyUI`,
    `${componentName} React Component for Tailwind CSS | EasyUI`,
    `${componentName} React Component for Tailwind UI | EasyUI`,
    `${componentName} Component for React Apps with Tailwind CSS | EasyUI`,
    `${componentName} Component for React Apps | EasyUI`,
    `${componentName} Component for Tailwind UI | EasyUI`,
    `${componentName} React UI Component | Tailwind CSS | EasyUI`,
    `${componentName} React UI Component for Apps | EasyUI`,
    `${componentName} React UI Component | EasyUI`,
    `${componentName} Component | Tailwind UI | EasyUI`,
  ];

  const title = candidates.find((candidate) => candidate.length >= 50 && candidate.length <= 60);
  if (title) return title;

  const suffix = ' React UI Component | EasyUI';
  const availableNameLength = 60 - suffix.length;
  const shortenedName = `${componentName.slice(0, availableNameLength - 1).trimEnd()}…`;
  return `${shortenedName}${suffix}`;
}

function getComponentSEODescription(description: string): string {
  let normalized = description.replace(/\s+/g, ' ').trim();

  const usefulAdditions = [
    ' Live preview.',
    ' Copy-ready React source.',
    ' Built for React apps.',
  ];
  let additionIndex = 0;
  while (normalized.length < 140 && additionIndex < usefulAdditions.length) {
    normalized += usefulAdditions[additionIndex];
    additionIndex += 1;
  }

  if (normalized.length <= 160) return normalized;

  const maxContentLength = 159;
  const lastWordBoundary = normalized.lastIndexOf(' ', maxContentLength);
  const cutAt = lastWordBoundary >= 140 ? lastWordBoundary : maxContentLength;
  return `${normalized.slice(0, cutAt).trimEnd()}…`;
}

/**
 * Generates SEO metadata for any EasyUI component.
 * Accepts the lightweight ComponentCatalogIndex type so that
 * metadata can be computed without loading the full component catalog.
 */
export function getComponentSEO(component: ComponentCatalogIndex): PageSEOMeta {
  const compTitle = getComponentSEOTitle(component.name);
  const canonical = getCanonicalUrl(`components/${component.id}`);
  const sourceDescription =
    component.description ||
    `A responsive, accessible React ${component.name.toLowerCase()} component from EasyUI with customizable styles, states, and spring physics animations.`;
  const description = getComponentSEODescription(sourceDescription);

  const keywords = Array.from(
    new Set([
      `${component.name} component`,
      `React ${component.name.toLowerCase()}`,
      `${component.category} component`,
      ...component.badges,
      'Framer Motion',
      'Tailwind CSS',
      'EasyUI',
    ])
  );

  return {
    title: compTitle,
    description,
    canonical,
    ogTitle: compTitle,
    ogDescription: description,
    ogType: 'website',
    keywords,
    breadcrumbs: [
      { name: 'EasyUI', item: getCanonicalUrl('/') },
      { name: 'Components', item: getCanonicalUrl('components') },
      { name: component.name, item: canonical },
    ],
  };
}

/**
 * Resolves contextually relevant related components for any component.
 * Uses category matching, complementary interaction pairs, and catalog proximity.
 */
export function getRelatedComponents(
  currentComponent: ComponentCatalogIndex,
  allComponents: ComponentCatalogIndex[],
  limit = 4
): ComponentCatalogIndex[] {
  if (!currentComponent || !allComponents || allComponents.length === 0) return [];

  // Complementary pairings map for rich contextual suggestions
  const complementaryCategories: Record<string, string[]> = {
    Buttons: ['Forms', 'Overlays', 'Navigation'],
    Forms: ['Buttons', 'Feedback', 'Overlays', 'Auth'],
    Auth: ['Forms', 'Buttons', 'Feedback'],
    Overlays: ['Buttons', 'Forms', 'Feedback'],
    Navigation: ['Buttons', 'Overlays', 'Motion'],
    Feedback: ['Overlays', 'Forms', 'Motion'],
    Motion: ['Buttons', 'Navigation', 'Feedback'],
  };

  const currentCategory = currentComponent.category;
  const preferredCategories = complementaryCategories[currentCategory] || [];

  // Filter out the current component
  const pool = allComponents.filter((c) => c.id !== currentComponent.id);

  // Score candidate components
  const scored = pool.map((item) => {
    let score = 0;

    // Same category gets strong bonus
    if (item.category === currentCategory) {
      score += 10;
    } else if (preferredCategories.includes(item.category)) {
      score += 5;
    }

    // Common badges / feature tags
    const commonBadges = item.badges.filter((b) => currentComponent.badges.includes(b));
    score += commonBadges.length * 2;

    return { item, score };
  });

  // Sort descending by relevance score
  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.item);
}
