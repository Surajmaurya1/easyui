import { SEO_CONFIG } from './config';
import type { ComponentCatalogIndex } from '../../types/component';
import { getCanonicalUrl } from './helpers';

/**
 * WebSite schema with SearchAction for site-wide Command palette / component discovery.
 */
export function generateWebSiteSchema(): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SEO_CONFIG.siteName,
    url: getCanonicalUrl('/'),
    description: SEO_CONFIG.defaultDescription,
    inLanguage: 'en-US',
    author: {
      '@type': 'Person',
      name: SEO_CONFIG.author,
      url: SEO_CONFIG.repository,
    },
    publisher: {
      '@type': 'Organization',
      name: SEO_CONFIG.siteName,
      url: getCanonicalUrl('/'),
      logo: {
        '@type': 'ImageObject',
        url: `${SEO_CONFIG.siteUrl}/icon-512x512.png`,
      },
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SEO_CONFIG.siteUrl}/components?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Organization schema for EasyUI.
 */
export function generateOrganizationSchema(): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SEO_CONFIG.siteName,
    url: getCanonicalUrl('/'),
    logo: `${SEO_CONFIG.siteUrl}/icon-512x512.png`,
    sameAs: [SEO_CONFIG.repository, 'https://x.com/surajmaurya_m'],
    founder: {
      '@type': 'Person',
      name: SEO_CONFIG.author,
    },
  };
}

/**
 * BreadcrumbList schema for structured navigation hierarchy.
 */
export function generateBreadcrumbSchema(
  crumbs: Array<{ name: string; item: string }>
): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  };
}

/**
 * SoftwareApplication & ItemPage schema for individual EasyUI components.
 * Accepts the lightweight ComponentCatalogIndex type so that schema can be
 * generated without loading the full component catalog into the initial bundle.
 */
export function generateComponentSchema(component: ComponentCatalogIndex): Record<string, any> {
  const canonical = getCanonicalUrl(`components/${component.id}`);
  const breadcrumbList = generateBreadcrumbSchema([
    { name: 'EasyUI', item: getCanonicalUrl('/') },
    { name: 'Components', item: getCanonicalUrl('components') },
    { name: component.name, item: canonical },
  ]);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbList,
      {
        '@type': 'SoftwareApplication',
        '@id': `${canonical}#software`,
        name: `${component.name} Component`,
        operatingSystem: 'All',
        applicationCategory: 'DeveloperApplication',
        description: component.description,
        url: canonical,
        codeRepository: SEO_CONFIG.repository,
        programmingLanguage: 'TypeScript',
        softwareRequirements: 'React >= 18, Tailwind CSS, Framer Motion',
        author: {
          '@type': 'Person',
          name: SEO_CONFIG.author,
          url: SEO_CONFIG.repository,
        },
        offers: {
          '@type': 'Offer',
          price: '0.00',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'TechArticle',
        '@id': `${canonical}#article`,
        headline: `${component.name} Component for React — EasyUI`,
        description: component.description,
        url: canonical,
        datePublished: component.createdAt
          ? component.createdAt.includes('T')
            ? component.createdAt
            : `${component.createdAt}T00:00:00Z`
          : '2026-08-01T00:00:00Z',
        dateModified: component.createdAt
          ? component.createdAt.includes('T')
            ? component.createdAt
            : `${component.createdAt}T00:00:00Z`
          : '2026-08-01T00:00:00Z',
        author: {
          '@type': 'Person',
          name: SEO_CONFIG.author,
        },
        publisher: {
          '@type': 'Organization',
          name: SEO_CONFIG.siteName,
          logo: {
            '@type': 'ImageObject',
            url: `${SEO_CONFIG.siteUrl}/icon-512x512.png`,
          },
        },
        articleSection: component.category,
        keywords: [component.name, component.category, ...component.badges].join(', '),
      },
    ],
  };
}

/**
 * TechArticle schema for Documentation topics.
 */
export function generateDocArticleSchema(topic: {
  id: string;
  title: string;
  description: string;
}): Record<string, any> {
  const canonical = getCanonicalUrl(`docs/${topic.id}`);
  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'EasyUI', item: getCanonicalUrl('/') },
    { name: 'Documentation', item: getCanonicalUrl('docs/introduction') },
    { name: topic.title.split('—')[0].trim(), item: canonical },
  ]);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbs,
      {
        '@type': 'TechArticle',
        '@id': `${canonical}#article`,
        headline: topic.title,
        description: topic.description,
        url: canonical,
        inLanguage: 'en-US',
        author: {
          '@type': 'Person',
          name: SEO_CONFIG.author,
          url: SEO_CONFIG.repository,
        },
        publisher: {
          '@type': 'Organization',
          name: SEO_CONFIG.siteName,
          logo: {
            '@type': 'ImageObject',
            url: `${SEO_CONFIG.siteUrl}/icon-512x512.png`,
          },
        },
      },
    ],
  };
}

/**
 * ItemList schema for the All Components directory.
 */
export function generateComponentCatalogSchema(
  components: Array<Pick<ComponentCatalogIndex, 'id' | 'name' | 'description'>>,
  currentPage = 1
): Record<string, any> {
  const canonical = getCanonicalUrl(currentPage > 1 ? `components/page/${currentPage}` : 'components');
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'EasyUI Component Library',
    description: 'A curated collection of animated, accessible React components built with Tailwind CSS and Framer Motion.',
    url: canonical,
    numberOfItems: components.length,
    itemListElement: components.map((comp, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: getCanonicalUrl(`components/${comp.id}`),
      name: comp.name,
      description: comp.description,
    })),
  };
}

export const SPONSOR_FAQ_ENTRIES = [
  {
    question: 'How does it work',
    answer: 'You pay securely through checkout with a one-time payment, then send your logo, company name, and link through a short Tally form. I’ll email to confirm I received your details, and your logo will go live within 24 hours. No calls, back and forth, or account to create.',
  },
  {
    question: 'What exactly do I get',
    answer: 'Your logo appears on the home page and sponsors page, alongside a link to your site with UTM tags for campaign attribution in your analytics. Your placement goes live within 24 hours of sending your details and stays up for one full month. It’s one payment with no auto-renewal.',
  },
  {
    question: 'Why sponsor EasyUI',
    answer: 'EasyUI grows every day, with new components and developers using them in real products. Your logo appears where developers choose tools for a project. Early sponsors get the launch price and help keep EasyUI free and open source.',
  },
  {
    question: 'What happens after the month ends, and how many spots are there',
    answer: 'There are only four spots, filled first come, first placed. Your payment doesn’t renew automatically, and your logo comes down when the month ends. You can sponsor again if a spot is open. The launch price may increase next month.',
  },
  {
    question: 'How is my sponsor slot assigned',
    answer: 'Checkout does not reserve a specific slot. I’ll verify completed payments in Dodo Payments and assign placements by Dodo’s payment time, then email you to confirm. If all four slots fill before your payment completes, I’ll contact you about a refund or waitlist.',
  },
] as const;

export function generateSponsorsFAQSchema(
  faqs: ReadonlyArray<{ question: string; answer: string }> = SPONSOR_FAQ_ENTRIES
): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}
